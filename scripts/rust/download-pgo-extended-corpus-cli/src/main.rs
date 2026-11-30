//! Pure Rust CLI port of `scripts/download_pgo_extended_corpus.py`.

#![forbid(unsafe_code)]

use std::fmt::Write as _;
use std::io::{Read, Write};
use std::path::Path;
use std::process::ExitCode;

use flate2::read::GzDecoder;
use serde_yaml_ng::Value;
use sha2::{Digest, Sha256};
use tar::Archive;

const EXTENDED_CORPUS_KEY: &str = "pgo-extended-corpus";

fn download_corpus(
    corpus_url: &str,
    expected_sha256: &str,
    output_path: &Path,
) -> Result<(), String> {
    let resp = ureq::get(corpus_url)
        .call()
        .map_err(|e| format!("HTTPError: {e}"))?;

    std::fs::create_dir_all(output_path).map_err(|e| format!("OSError: {e}"))?;
    let archive_path = output_path.join("corpus.tar.gz");

    let mut reader = resp.into_reader();
    let mut file = std::fs::File::create(&archive_path).map_err(|e| format!("OSError: {e}"))?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 65536];
    loop {
        let n = reader.read(&mut buf).map_err(|e| format!("OSError: {e}"))?;
        if n == 0 {
            break;
        }
        file.write_all(&buf[..n])
            .map_err(|e| format!("OSError: {e}"))?;
        hasher.update(&buf[..n]);
    }
    drop(file);

    let digest = hasher.finalize();
    let mut actual_sha256 = String::with_capacity(64);
    for b in digest {
        let _ = write!(actual_sha256, "{b:02x}");
    }
    if actual_sha256 != expected_sha256 {
        let _ = std::fs::remove_file(&archive_path);
        return Err("ValueError: SHA256 checksum does not match expected value.".to_string());
    }

    println!("Checksum verified ({expected_sha256}). Extracting corpus...");
    let archive_file = std::fs::File::open(&archive_path).map_err(|e| format!("OSError: {e}"))?;
    let gz = GzDecoder::new(archive_file);
    let mut archive = Archive::new(gz);
    archive
        .unpack(output_path)
        .map_err(|e| format!("TarError: {e}"))?;

    for entry in std::fs::read_dir(output_path).map_err(|e| format!("OSError: {e}"))? {
        let entry = entry.map_err(|e| format!("OSError: {e}"))?;
        let name = entry.file_name().to_string_lossy().into_owned();
        if name.starts_with("JetStream-") {
            std::fs::rename(entry.path(), output_path.join("JetStream"))
                .map_err(|e| format!("OSError: {e}"))?;
            break;
        }
    }

    std::fs::remove_file(&archive_path).map_err(|e| format!("OSError: {e}"))?;
    println!(
        "Corpus downloaded and extracted to: {}",
        output_path.display()
    );
    Ok(())
}

fn run() -> Result<(), String> {
    println!("\n------------------------------------\n");
    println!("Fetching PGO extended corpus information from Taskcluster...");
    let taskcluster_path = Path::new("taskcluster")
        .join("kinds")
        .join("fetch")
        .join("benchmarks.yml");
    let yaml_text =
        std::fs::read_to_string(&taskcluster_path).map_err(|e| format!("OSError: {e}"))?;
    let benchmarks: Value =
        serde_yaml_ng::from_str(&yaml_text).map_err(|e| format!("YAMLError: {e}"))?;

    let fetch_info = benchmarks
        .get(EXTENDED_CORPUS_KEY)
        .and_then(|v| v.get("fetch"))
        .ok_or_else(|| "KeyError: missing pgo-extended-corpus.fetch".to_string())?;
    let url = fetch_info
        .get("url")
        .and_then(Value::as_str)
        .ok_or_else(|| "KeyError: missing fetch.url".to_string())?;
    let sha256 = fetch_info
        .get("sha256")
        .and_then(Value::as_str)
        .ok_or_else(|| "KeyError: missing fetch.sha256".to_string())?;

    download_corpus(url, sha256, Path::new("pgo-extended-corpus"))?;
    println!("\n------------------------------------\n");
    Ok(())
}

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("{err}");
            ExitCode::from(1)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_taskcluster_yaml_structure() {
        let yml = "pgo-extended-corpus:\n  fetch:\n    url: https://example.com/c.tar.gz\n    sha256: deadbeef\n";
        let v: Value = serde_yaml_ng::from_str(yml).unwrap();
        assert_eq!(
            v[EXTENDED_CORPUS_KEY]["fetch"]["url"].as_str(),
            Some("https://example.com/c.tar.gz")
        );
        assert_eq!(
            v[EXTENDED_CORPUS_KEY]["fetch"]["sha256"].as_str(),
            Some("deadbeef")
        );
    }
}
