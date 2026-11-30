//! Pure Rust CLI port of `scripts/prepare-flatpak-release.py`.

#![forbid(unsafe_code)]

use std::fmt::Write as _;
use std::io::Read;
use std::path::Path;
use std::process::ExitCode;

use clap::Parser;
use sha2::{Digest, Sha256};

const FLATID: &str = "app.zen_browser.zen";

#[derive(Parser)]
#[command(about = "Prepare flatpak release")]
struct Args {
    /// Version of the release
    #[arg(long)]
    version: String,

    /// Linux archive
    #[arg(long)]
    linux_archive: String,

    /// Linux aarch64 archive
    #[arg(long)]
    linux_aarch64_archive: String,

    /// Flatpak archive
    #[arg(long)]
    flatpak_archive: String,

    /// Output file
    #[arg(long, default_value = "app.zen_browser.zen.yml")]
    output: String,

    /// Template root
    #[arg(long, default_value = "flatpak")]
    template_root: String,
}

fn get_sha256sum(filename: &str) -> Result<String, ()> {
    let mut file = match std::fs::File::open(filename) {
        Ok(f) => f,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            println!("File {filename} not found.");
            return Err(());
        }
        Err(e) => {
            eprintln!("OSError: {e}");
            return Err(());
        }
    };
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 65536];
    loop {
        let n = match file.read(&mut buf) {
            Ok(0) => break,
            Ok(n) => n,
            Err(e) => {
                eprintln!("OSError: {e}");
                return Err(());
            }
        };
        hasher.update(&buf[..n]);
    }
    let digest = hasher.finalize();
    let mut hex = String::with_capacity(64);
    for b in digest {
        let _ = write!(hex, "{b:02x}");
    }
    Ok(hex)
}

fn get_template(template_root: &str) -> Result<String, ()> {
    let path = Path::new(template_root).join(format!("{FLATID}.yml.template"));
    println!("Reading template {}", path.display());
    match std::fs::read_to_string(&path) {
        Ok(s) => Ok(s),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            println!("Template {} not found.", path.display());
            Err(())
        }
        Err(e) => {
            eprintln!("OSError: {e}");
            Err(())
        }
    }
}

fn build_template(
    template: &str,
    linux_sha256: &str,
    flatpak_sha256: &str,
    version: &str,
    linux_aarch64_sha256: &str,
) -> String {
    println!("Building template with version {version}");
    println!("\tLinux archive sha256: {linux_sha256}");
    println!("\tLinux aarch64 archive sha256: {linux_aarch64_sha256}");
    println!("\tFlatpak archive sha256: {flatpak_sha256}");

    template
        .replace("{linux_sha256}", linux_sha256)
        .replace("{flatpak_sha256}", flatpak_sha256)
        .replace("{version}", version)
        .replace("{linux_aarch64_sha256}", linux_aarch64_sha256)
}

fn run() -> Result<(), ()> {
    let args = Args::parse();
    let linux_sha256 = get_sha256sum(&args.linux_archive)?;
    let linux_aarch64_sha256 = get_sha256sum(&args.linux_aarch64_archive)?;
    let flatpak_sha256 = get_sha256sum(&args.flatpak_archive)?;
    let template = get_template(&args.template_root)?;
    let rendered = build_template(
        &template,
        &linux_sha256,
        &flatpak_sha256,
        &args.version,
        &linux_aarch64_sha256,
    );
    println!("Writing output to {}", args.output);
    std::fs::write(&args.output, rendered).map_err(|e| {
        eprintln!("OSError: {e}");
    })
}

fn main() -> ExitCode {
    if run().is_ok() {
        ExitCode::SUCCESS
    } else {
        ExitCode::from(1)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_sha256_and_renders_template() {
        let dir = std::env::temp_dir().join("zen_flatpak_test");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("a.tar.xz");
        std::fs::write(&file, b"abc").unwrap();

        let sum = get_sha256sum(&file.to_string_lossy()).unwrap();
        assert_eq!(
            sum,
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );

        let rendered = build_template(
            "ver={version}\nx64={linux_sha256}\narm={linux_aarch64_sha256}\nfp={flatpak_sha256}\n",
            "h1",
            "h3",
            "1.0.0",
            "h2",
        );
        assert_eq!(rendered, "ver=1.0.0\nx64=h1\narm=h2\nfp=h3\n");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
