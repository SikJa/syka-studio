// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

//! Syka Studio's installer. It shows `ui/index.html` (the same page the browser preview shows) in WebView2 and installs
//! the payload appended to its own executable: a zip whose `app/` goes to the chosen install folder and whose `data/`
//! (the listening engine) goes to the person's data folder. Per user, no administrator rights: shortcuts, start with
//! Windows, an entry in Apps and features, and an uninstaller that never touches the person's projects or data.

#![windows_subsystem = "windows"]

use std::borrow::Cow;
use std::fs::{self, File, OpenOptions};
use std::io::{self, Read, Seek, SeekFrom, Write};
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::Command;

use serde_json::{json, Value};
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy};
use tao::window::WindowBuilder;
use winreg::enums::HKEY_CURRENT_USER;
use winreg::RegKey;
use wry::http::{header::CONTENT_TYPE, Request, Response};
use wry::WebViewBuilder;

const PRODUCT: &str = "Syka Studio";
const APP_EXE: &str = "Syka Studio.exe";
const UNINSTALLER: &str = "Desinstalar Syka Studio.exe";
// Not "SykaStudio": that key belongs to the older Squirrel install, which this one must leave alone.
const UNINSTALL_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\SykaStudioSetup";
const RUN_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const RUN_VALUE: &str = "SykaStudio";
/// The payload trailer: the zip's length (u64, little endian) and these eight bytes, at the very end of the exe.
const MAGIC: &[u8; 8] = b"SYKAPKG1";
const NO_WINDOW: u32 = 0x0800_0000;

const PAGE: &[u8] = include_bytes!("../../ui/index.html");
const MASCOT: &[u8] = include_bytes!("../../ui/mascot.js");
const ICON: &[u8] = include_bytes!("../../../syka-assets/icon.svg");

/// What the page calls: `window.sykaInstaller`, answered through `__sykaReply` and fed by `__sykaProgress`.
const SHIM: &str = r#"(() => {
  let next = 0; const waiting = new Map(); let progress = null;
  window.__sykaReply = (id, ok, value) => { const w = waiting.get(id); if (!w) return; waiting.delete(id); ok ? w.resolve(value) : w.reject(new Error(value)); };
  window.__sykaProgress = (percent, stage) => progress && progress(percent, stage);
  const call = (cmd, args) => new Promise((resolve, reject) => { const id = ++next; waiting.set(id, { resolve, reject }); window.ipc.postMessage(JSON.stringify({ id, cmd, args })); });
  window.sykaInstaller = {
    info: () => call('info'), pick: (kind, current) => call('pick', { kind, current }),
    install: (options, onProgress) => { progress = onProgress; return call('install', options); },
    finish: options => call('finish', options), close: () => call('close'), drag: () => window.ipc.postMessage(JSON.stringify({ cmd: 'drag' })),
  };
})();"#;

enum UserEvent { Eval(String), Close, Drag }

// ---------------------------------------------------------------- payload

/// Where the appended zip starts and how long it is, if this executable carries one.
fn payload_range(exe: &Path) -> io::Result<Option<(u64, u64)>> {
    let mut file = File::open(exe)?;
    let size = file.metadata()?.len();
    if size < 16 { return Ok(None); }
    file.seek(SeekFrom::End(-16))?;
    let mut trailer = [0u8; 16];
    file.read_exact(&mut trailer)?;
    if &trailer[8..] != MAGIC { return Ok(None); }
    let len = u64::from_le_bytes(trailer[..8].try_into().unwrap());
    if len + 16 > size { return Ok(None); }
    Ok(Some((size - 16 - len, len)))
}

/// A window onto part of a file, so the zip reader sees the payload as if it were its own file.
struct Window { file: File, start: u64, len: u64, pos: u64 }
impl Read for Window {
    fn read(&mut self, buf: &mut [u8]) -> io::Result<usize> {
        let left = self.len.saturating_sub(self.pos);
        if left == 0 { return Ok(0); }
        let take = buf.len().min(left as usize);
        self.file.seek(SeekFrom::Start(self.start + self.pos))?;
        let n = self.file.read(&mut buf[..take])?;
        self.pos += n as u64;
        Ok(n)
    }
}
impl Seek for Window {
    fn seek(&mut self, to: SeekFrom) -> io::Result<u64> {
        let target = match to { SeekFrom::Start(n) => n as i64, SeekFrom::End(n) => self.len as i64 + n, SeekFrom::Current(n) => self.pos as i64 + n };
        if target < 0 { return Err(io::Error::new(io::ErrorKind::InvalidInput, "before the payload")); }
        self.pos = target as u64;
        Ok(self.pos)
    }
}

fn open_payload() -> Result<zip::ZipArchive<Window>, String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let (start, len) = payload_range(&exe).map_err(|e| e.to_string())?
        .ok_or("Este instalador no trae Syka Studio adentro. Descargá el instalador completo.")?;
    let file = File::open(&exe).map_err(|e| e.to_string())?;
    zip::ZipArchive::new(Window { file, start, len, pos: 0 }).map_err(|e| format!("El instalador está dañado: {e}"))
}

// ---------------------------------------------------------------- folders and Windows

fn env_path(name: &str) -> PathBuf { PathBuf::from(std::env::var_os(name).unwrap_or_default()) }
fn default_app_folder() -> PathBuf { env_path("LOCALAPPDATA").join("Programs").join(PRODUCT) }
fn launch_roots_file() -> PathBuf { env_path("APPDATA").join(PRODUCT).join("launch-roots.json") }

/// The data folder Syka already uses on this computer, or a new one in Documents.
fn default_data_folder() -> PathBuf {
    if let Ok(text) = fs::read_to_string(launch_roots_file()) {
        if let Ok(value) = serde_json::from_str::<Value>(&text) {
            if let Some(root) = value.get("runtimeRoot").and_then(Value::as_str) { if Path::new(root).is_absolute() { return PathBuf::from(root); } }
        }
    }
    env_path("USERPROFILE").join("Documents").join(PRODUCT)
}

/// Free bytes on the drive of `path` (or of its first existing parent).
fn free_space(path: &Path) -> u64 {
    let mut probe = path.to_path_buf();
    while !probe.exists() { if !probe.pop() { break; } }
    fs2::available_space(&probe).unwrap_or(0)
}

/// Runs a short PowerShell script with no window; shortcuts need the Shell's COM object.
fn powershell(script: &str, args: &[&str]) -> Result<(), String> {
    let quoted: Vec<String> = args.iter().map(|a| format!("'{}'", a.replace('\'', "''"))).collect();
    let status = Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", &format!("& {{ {script} }} {}", quoted.join(" "))])
        .creation_flags(NO_WINDOW).status().map_err(|e| e.to_string())?;
    if status.success() { Ok(()) } else { Err("No se pudo crear un acceso directo.".into()) }
}

const SHORTCUT: &str = "param($kind, $target, $dir, $remove) \
  $folder = if ($kind -eq 'desktop') { [Environment]::GetFolderPath('Desktop') } else { [Environment]::GetFolderPath('Programs') }; \
  $shell = New-Object -ComObject WScript.Shell; \
  $mine = @('Syka Studio.lnk', 'Syka Studio (nueva).lnk') | ForEach-Object { Join-Path $folder $_ } | Where-Object { (Test-Path -LiteralPath $_) -and $shell.CreateShortcut($_).TargetPath -eq $target }; \
  if ($remove -eq '1') { $mine | ForEach-Object { Remove-Item -LiteralPath $_ }; return }; \
  if ($mine) { $link = @($mine)[0] } else { \
    $link = Join-Path $folder 'Syka Studio.lnk'; \
    if (Test-Path -LiteralPath $link) { $old = $shell.CreateShortcut($link).TargetPath; if ($old -and (Test-Path -LiteralPath $old)) { $link = Join-Path $folder 'Syka Studio (nueva).lnk' } } }; \
  $s = $shell.CreateShortcut($link); $s.TargetPath = $target; $s.WorkingDirectory = $dir; \
  $s.IconLocation = \"$target,0\"; $s.Description = 'Syka Studio'; $s.Save()";

fn shortcut(kind: &str, app: &Path, remove: bool) -> Result<(), String> {
    let target = app.join(APP_EXE);
    powershell(SHORTCUT, &[kind, &target.to_string_lossy(), &app.to_string_lossy(), if remove { "1" } else { "0" }])
}

/// Syka is open from this folder: its executable cannot be opened for writing while it runs.
fn app_running(app: &Path) -> bool {
    let exe = app.join(APP_EXE);
    exe.exists() && OpenOptions::new().write(true).open(&exe).is_err()
}

fn dir_size(path: &Path) -> u64 {
    fs::read_dir(path).map(|entries| entries.flatten().map(|e| {
        let p = e.path();
        if p.is_dir() { dir_size(&p) } else { e.metadata().map(|m| m.len()).unwrap_or(0) }
    }).sum()).unwrap_or(0)
}

// ---------------------------------------------------------------- install

struct Options { app: PathBuf, data: PathBuf, desktop: bool, start_menu: bool, autostart: bool }

fn read_options(args: &Value) -> Result<Options, String> {
    let path = |key: &str| -> Result<PathBuf, String> {
        let p = PathBuf::from(args.get(key).and_then(Value::as_str).unwrap_or_default().trim());
        if p.is_absolute() { Ok(p) } else { Err("Elegí una carpeta completa (con su unidad, como C:\\).".into()) }
    };
    let flag = |key: &str| args.get(key).and_then(Value::as_bool).unwrap_or(false);
    Ok(Options { app: path("appFolder")?, data: path("dataFolder")?, desktop: flag("desktop"), start_menu: flag("startMenu"), autostart: flag("autostart") })
}

/// Installs, reporting `(percent, stage)`: 0 copying Syka, 1 the listening engine, 2 shortcuts, 3 Windows' records.
fn install(options: &Options, version: &str, progress: &dyn Fn(u32, u32)) -> Result<(), String> {
    if app_running(&options.app) { return Err("Syka Studio está abierta desde esa carpeta. Cerrala y volvé a intentar.".into()); }
    let mut archive = open_payload()?;
    fs::create_dir_all(&options.app).map_err(|e| format!("No se pudo crear la carpeta de instalación: {e}"))?;
    fs::create_dir_all(&options.data).map_err(|e| format!("No se pudo crear la carpeta de datos: {e}"))?;
    // An update replaces Syka's own files; only a folder that holds Syka is cleared.
    let old = options.app.join("resources").join("app");
    if options.app.join(APP_EXE).exists() && old.exists() { fs::remove_dir_all(&old).map_err(|e| format!("No se pudo reemplazar la versión anterior: {e}"))?; }

    let mut total: u64 = 0;
    for i in 0..archive.len() { if let Ok(entry) = archive.by_index_raw(i) { total += entry.size(); } }
    let (mut done, mut last) = (0u64, u32::MAX);
    for i in 0..archive.len() {
        let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
        let Some(name) = entry.enclosed_name() else { continue };
        let (stage, target) = if let Ok(rest) = name.strip_prefix("app") { (0, options.app.join(rest)) }
            else if let Ok(rest) = name.strip_prefix("data") { (1, options.data.join(rest)) } else { continue };
        if entry.is_dir() { fs::create_dir_all(&target).map_err(|e| e.to_string())?; continue; }
        // The person's data is never overwritten: a listening engine already in place stays as it is.
        if stage == 1 && target.exists() { done += entry.size(); continue; }
        if let Some(parent) = target.parent() { fs::create_dir_all(parent).map_err(|e| e.to_string())?; }
        let mut out = File::create(&target).map_err(|e| format!("No se pudo escribir {}: {e}", target.display()))?;
        let mut buf = vec![0u8; 1 << 20];
        loop {
            let n = entry.read(&mut buf).map_err(|e| e.to_string())?;
            if n == 0 { break; }
            out.write_all(&buf[..n]).map_err(|e| format!("No se pudo escribir {}: {e}", target.display()))?;
            done += n as u64;
            let percent = if total == 0 { 90 } else { (done * 90 / total) as u32 };
            if percent != last { last = percent; progress(percent, stage); }
        }
    }

    // The uninstaller is this program without its payload.
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let head = match payload_range(&exe).map_err(|e| e.to_string())? { Some((start, _)) => start, None => fs::metadata(&exe).map_err(|e| e.to_string())?.len() };
    let mut uninstaller = Vec::with_capacity(head as usize);
    File::open(&exe).map_err(|e| e.to_string())?.take(head).read_to_end(&mut uninstaller).map_err(|e| e.to_string())?;
    fs::write(options.app.join(UNINSTALLER), uninstaller).map_err(|e| e.to_string())?;

    progress(92, 2);
    shortcut("desktop", &options.app, !options.desktop)?;
    shortcut("startMenu", &options.app, !options.start_menu)?;

    progress(96, 3);
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let exe_path = options.app.join(APP_EXE).to_string_lossy().to_string();
    let (run, _) = hkcu.create_subkey(RUN_KEY).map_err(|e| e.to_string())?;
    if options.autostart { run.set_value(RUN_VALUE, &format!("\"{exe_path}\"")).map_err(|e| e.to_string())?; } else { let _ = run.delete_value(RUN_VALUE); }
    let (key, _) = hkcu.create_subkey(UNINSTALL_KEY).map_err(|e| e.to_string())?;
    let uninstall = format!("\"{}\" --uninstall", options.app.join(UNINSTALLER).display());
    for (name, value) in [("DisplayName", PRODUCT.to_string()), ("DisplayVersion", version.to_string()), ("Publisher", "Sikora (SikJa)".to_string()),
        ("DisplayIcon", format!("{exe_path},0")), ("InstallLocation", options.app.to_string_lossy().to_string()), ("UninstallString", uninstall.clone()), ("QuietUninstallString", format!("{uninstall} --quiet"))] {
        key.set_value(name, &value).map_err(|e| e.to_string())?;
    }
    key.set_value("EstimatedSize", &((dir_size(&options.app) / 1024) as u32)).map_err(|e| e.to_string())?;
    key.set_value("NoModify", &1u32).map_err(|e| e.to_string())?;
    key.set_value("NoRepair", &1u32).map_err(|e| e.to_string())?;

    // Syka reads its data folder from here when it is opened without the launcher (see apps/desktop/src/runtime-paths.ts).
    let pointer = launch_roots_file();
    let current = fs::read_to_string(&pointer).ok().and_then(|t| serde_json::from_str::<Value>(&t).ok());
    let same = current.as_ref().and_then(|v| v.get("runtimeRoot")).and_then(Value::as_str)
        .is_some_and(|root| root.eq_ignore_ascii_case(&options.data.to_string_lossy()));
    if !same {
        let media = options.data.join("Proyectos");
        fs::create_dir_all(&media).map_err(|e| e.to_string())?;
        if let Some(parent) = pointer.parent() { fs::create_dir_all(parent).map_err(|e| e.to_string())?; }
        fs::write(&pointer, serde_json::to_string_pretty(&json!({ "runtimeRoot": options.data, "mediaRoot": media })).unwrap()).map_err(|e| e.to_string())?;
    }
    progress(100, 4);
    Ok(())
}

fn payload_version() -> String {
    (|| -> Option<String> {
        let mut archive = open_payload().ok()?;
        let mut file = archive.by_name("app/resources/app/package.json").ok()?;
        let mut text = String::new();
        file.read_to_string(&mut text).ok()?;
        serde_json::from_str::<Value>(&text).ok()?.get("version")?.as_str().map(str::to_string)
    })().unwrap_or_else(|| "—".into())
}

fn payload_size() -> u64 {
    open_payload().map(|mut a| (0..a.len()).filter_map(|i| a.by_index_raw(i).ok().map(|e| e.size())).sum()).unwrap_or(0)
}

// ---------------------------------------------------------------- uninstall

fn uninstall(args: &[String]) {
    let self_exe = std::env::current_exe().unwrap_or_default();
    // The uninstaller runs from a temporary copy, so the install folder (which holds it) can be removed.
    let target = args.iter().position(|a| a == "--target").and_then(|i| args.get(i + 1)).map(PathBuf::from);
    let quiet = args.iter().any(|a| a == "--quiet");
    let Some(app) = target else {
        let app = self_exe.parent().map(Path::to_path_buf).unwrap_or_default();
        let copy = env_path("TEMP").join(format!("syka-desinstalar-{}.exe", std::process::id()));
        // A freshly copied exe can be held for a moment (the antivirus scans it), so starting it is retried.
        let started = fs::copy(&self_exe, &copy).is_ok() && (0..20).any(|attempt| {
            if attempt > 0 { std::thread::sleep(std::time::Duration::from_millis(500)); }
            let mut command = Command::new(&copy);
            command.args(["--uninstall", "--target", &app.to_string_lossy()]);
            if quiet { command.arg("--quiet"); }
            command.spawn().is_ok()
        });
        if !started && !quiet {
            rfd::MessageDialog::new().set_title("Desinstalar Syka Studio").set_description("No se pudo iniciar el desinstalador. Probá de nuevo en un momento.").show();
        }
        if !started { std::process::exit(1); }
        return;
    };
    if !quiet {
        let yes = rfd::MessageDialog::new().set_title("Desinstalar Syka Studio")
            .set_description("¿Desinstalar Syka Studio? Tus proyectos, tu biblioteca y tus datos no se borran.")
            .set_buttons(rfd::MessageButtons::YesNo).show();
        if yes != rfd::MessageDialogResult::Yes { return; }
    }
    if app_running(&app) {
        if !quiet { rfd::MessageDialog::new().set_title("Desinstalar Syka Studio").set_description("Syka Studio está abierta. Cerrala y volvé a desinstalar.").show(); }
        return;
    }
    let _ = shortcut("desktop", &app, true);
    let _ = shortcut("startMenu", &app, true);
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    if let Ok(run) = hkcu.open_subkey_with_flags(RUN_KEY, winreg::enums::KEY_WRITE) { let _ = run.delete_value(RUN_VALUE); }
    let _ = hkcu.delete_subkey_all(UNINSTALL_KEY);
    // Only a folder that holds Syka is removed.
    let removed = app.join(APP_EXE).exists() && fs::remove_dir_all(&app).is_ok();
    if !quiet {
        rfd::MessageDialog::new().set_title("Desinstalar Syka Studio")
            .set_description(if removed { "Syka Studio se desinstaló. Tus proyectos y datos siguen en su carpeta." } else { "Syka Studio se quitó de Windows, pero quedaron archivos en su carpeta. Podés borrarla a mano." })
            .show();
    }
    // The temporary copy removes itself once it has closed.
    // raw_arg: cmd reads its own quotes, not the escaped ones Rust would write.
    let _ = Command::new("cmd").raw_arg(format!("/C ping -n 3 127.0.0.1 >nul & del \"{}\"", self_exe.display())).creation_flags(NO_WINDOW).spawn();
}

// ---------------------------------------------------------------- window

fn reply(proxy: &EventLoopProxy<UserEvent>, id: &Value, result: Result<Value, String>) {
    let (ok, value) = match result { Ok(v) => (true, v), Err(e) => (false, Value::String(e)) };
    let _ = proxy.send_event(UserEvent::Eval(format!("window.__sykaReply({id}, {ok}, {value})")));
}

fn handle(proxy: EventLoopProxy<UserEvent>, message: String) {
    let Ok(message) = serde_json::from_str::<Value>(&message) else { return };
    let id = message.get("id").cloned().unwrap_or(Value::Null);
    let args = message.get("args").cloned().unwrap_or(Value::Null);
    match message.get("cmd").and_then(Value::as_str).unwrap_or_default() {
        "drag" => { let _ = proxy.send_event(UserEvent::Drag); }
        "close" => { let _ = proxy.send_event(UserEvent::Close); }
        "info" => { std::thread::spawn(move || {
            let app = default_app_folder();
            let language = sys_locale::get_locale().unwrap_or_default().chars().take(2).collect::<String>().to_lowercase();
            reply(&proxy, &id, Ok(json!({ "version": payload_version(), "needBytes": payload_size(), "freeBytes": free_space(&app),
                "language": language, "appFolder": app, "dataFolder": default_data_folder() })));
        }); }
        "pick" => { std::thread::spawn(move || {
            let current = args.get("current").and_then(Value::as_str).map(PathBuf::from);
            let mut dialog = rfd::FileDialog::new().set_title(if args.get("kind").and_then(Value::as_str) == Some("data") { "Carpeta de tus proyectos y datos" } else { "Carpeta de instalación" });
            if let Some(dir) = current.as_ref().and_then(|c| c.ancestors().find(|p| p.exists())) { dialog = dialog.set_directory(dir); }
            let picked = dialog.pick_folder().map(|folder| {
                // A folder picked for the app gets its own "Syka Studio" inside, as installers do.
                if args.get("kind").and_then(Value::as_str) == Some("app") && !folder.ends_with(PRODUCT) { folder.join(PRODUCT) } else { folder }
            });
            reply(&proxy, &id, Ok(match picked { Some(p) => json!({ "path": p, "freeBytes": free_space(&p) }), None => Value::Null }));
        }); }
        "install" => { std::thread::spawn(move || {
            let result = read_options(&args).and_then(|options| {
                let progress_proxy = proxy.clone();
                install(&options, &payload_version(), &move |percent, stage| { let _ = progress_proxy.send_event(UserEvent::Eval(format!("window.__sykaProgress({percent}, {stage})"))); })
                    .map(|_| json!({ "appFolder": options.app }))
            });
            reply(&proxy, &id, result);
        }); }
        "finish" => {
            if args.get("openNow").and_then(Value::as_bool).unwrap_or(false) {
                if let Some(app) = args.get("appFolder").and_then(Value::as_str) {
                    let _ = Command::new(Path::new(app).join(APP_EXE)).current_dir(app).spawn();
                }
            }
            reply(&proxy, &id, Ok(Value::Null));
            let _ = proxy.send_event(UserEvent::Close);
        }
        _ => reply(&proxy, &id, Err("Pedido desconocido.".into())),
    }
}

fn serve(path: &str) -> Response<Cow<'static, [u8]>> {
    let (body, kind): (&'static [u8], &str) = match path {
        "/installer/ui/index.html" | "/" => (PAGE, "text/html; charset=utf-8"),
        "/installer/ui/mascot.js" => (MASCOT, "text/javascript"),
        "/syka-assets/icon.svg" => (ICON, "image/svg+xml"),
        _ => return Response::builder().status(404).body(Cow::Borrowed(&b""[..])).unwrap(),
    };
    Response::builder().header(CONTENT_TYPE, kind).body(Cow::Borrowed(body)).unwrap()
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--uninstall") { uninstall(&args); return; }
    // --silent [--app <folder>] [--data <folder>] [--desktop] [--start-menu] [--autostart]: installs without the window;
    // the exit code says whether it worked.
    if args.iter().any(|a| a == "--silent") {
        let value = |name: &str| args.iter().position(|a| a == name).and_then(|i| args.get(i + 1)).cloned();
        let has = |name: &str| args.iter().any(|a| a == name);
        let options = Options {
            app: value("--app").map(PathBuf::from).unwrap_or_else(default_app_folder),
            data: value("--data").map(PathBuf::from).unwrap_or_else(default_data_folder),
            desktop: has("--desktop"), start_menu: has("--start-menu"), autostart: has("--autostart"),
        };
        std::process::exit(match install(&options, &payload_version(), &|_, _| {}) { Ok(()) => 0, Err(_) => 1 });
    }

    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();
    let window = WindowBuilder::new().with_title("Instalar Syka Studio").with_decorations(false).with_resizable(false)
        .with_inner_size(tao::dpi::LogicalSize::new(720.0, 480.0)).build(&event_loop).expect("window");
    let ipc_proxy = proxy.clone();
    let webview = WebViewBuilder::new()
        .with_custom_protocol("syka".into(), |_id, request: Request<Vec<u8>>| serve(request.uri().path()))
        .with_initialization_script(SHIM)
        .with_ipc_handler(move |request: Request<String>| handle(ipc_proxy.clone(), request.body().clone()))
        .with_url("syka://localhost/installer/ui/index.html")
        .with_background_color((18, 18, 18, 255))
        .build(&window).expect("webview");

    event_loop.run(move |event, _, flow| {
        *flow = ControlFlow::Wait;
        match event {
            Event::UserEvent(UserEvent::Eval(script)) => { let _ = webview.evaluate_script(&script); }
            Event::UserEvent(UserEvent::Drag) => { let _ = window.drag_window(); }
            Event::UserEvent(UserEvent::Close) | Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => *flow = ControlFlow::Exit,
            _ => {}
        }
    });
}
