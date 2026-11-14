// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

//! syka-pack <out.zip> <prefix>=<folder> [...]: writes the installer's payload with the same zip library that reads it.
//! Windows' tar crashed on the app folder, so the payload is packed here.

use std::fs::File;
use std::io::{self, BufWriter};
use std::path::Path;
use zip::write::SimpleFileOptions;

fn add(zip: &mut zip::ZipWriter<BufWriter<File>>, root: &Path, dir: &Path, prefix: &str, skip: &[String], count: &mut u64) -> io::Result<()> {
    for entry in std::fs::read_dir(dir)? {
        let entry = entry?;
        let path = entry.path();
        let rel = path.strip_prefix(root).unwrap().to_string_lossy().replace('\\', "/");
        let name = format!("{prefix}/{rel}");
        if skip.iter().any(|s| name == *s || name.starts_with(&format!("{s}/"))) { continue; }
        // Junctions and links are followed: the payload holds what they point to.
        let meta = std::fs::metadata(&path)?;
        if meta.is_dir() {
            zip.add_directory(format!("{name}/"), SimpleFileOptions::default())?;
            add(zip, root, &path, prefix, skip, count)?;
        } else {
            let options = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated).large_file(meta.len() > 0xFFFF_0000);
            zip.start_file(name, options)?;
            io::copy(&mut File::open(&path)?, zip)?;
            *count += 1;
            if *count % 500 == 0 { eprintln!("  {count} archivos"); }
        }
    }
    Ok(())
}

fn main() -> io::Result<()> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let out = args.first().expect("syka-pack <out.zip> <prefix>=<folder> [--skip <prefix/path>]...");
    let mut zip = zip::ZipWriter::new(BufWriter::new(File::create(out)?));
    let skip: Vec<String> = args.windows(2).filter(|w| w[0] == "--skip").map(|w| w[1].clone()).collect();
    let mut count = 0;
    for spec in args.iter().skip(1).filter(|a| a.contains('=')) {
        let (prefix, folder) = spec.split_once('=').unwrap();
        let root = Path::new(folder);
        add(&mut zip, root, root, prefix, &skip, &mut count)?;
    }
    zip.finish()?;
    eprintln!("  {count} archivos en total");
    Ok(())
}
