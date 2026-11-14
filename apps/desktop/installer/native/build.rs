// The setup and its uninstaller carry Syka's icon and ask for no administrator rights (they install per user).
fn main() {
    let mut res = winresource::WindowsResource::new();
    res.set_icon("../../syka-assets/icon.ico");
    res.set("FileDescription", "Instalar Syka Studio");
    res.set("ProductName", "Syka Studio");
    res.set_manifest(
        r#"<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges>
    <requestedExecutionLevel level="asInvoker" uiAccess="false"/>
  </requestedPrivileges></security></trustInfo>
  <application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings>
    <dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true/pm</dpiAware>
    <dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2</dpiAwareness>
  </windowsSettings></application>
</assembly>"#,
    );
    res.compile().expect("Windows resources");
}
