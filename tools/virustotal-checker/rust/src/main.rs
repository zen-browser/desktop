//! Pure Rust port of `tools/virustotal-checker` (`malware_snitch`).

#![forbid(unsafe_code)]

use std::fmt::Write as _;
use std::io::Read;
use std::path::Path;
use std::process::ExitCode;

use serde_json::Value;
use sha2::{Digest, Sha256};

const DEFAULT_VT_UPLOAD_URL: &str = "https://www.virustotal.com/api/v3/files/upload_url";

fn calculate_sha256(file_path: &str) -> Result<String, String> {
    let mut file = std::fs::File::open(file_path)
        .map_err(|_| format!("Hasher Error: Failed to open file: {file_path}"))?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 8192];
    loop {
        let n = file
            .read(&mut buf)
            .map_err(|e| format!("Hasher Error: Failed to read {file_path}: {e}"))?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    let digest = hasher.finalize();
    let mut hex = String::with_capacity(64);
    for b in digest {
        let _ = write!(hex, "{b:02x}");
    }
    println!("\t[+] Hashed: {file_path} -> {hex}");
    Ok(hex)
}

fn upload_files(api_key: &str, files: &[String], upload_url: &str) -> Result<Vec<Value>, String> {
    for file in files {
        let _ = calculate_sha256(file);
    }

    let mut responses = Vec::new();
    for file in files {
        println!("\t[+] Uploading {file}");
        let data = match std::fs::read(file) {
            Ok(d) => d,
            Err(_) => {
                eprintln!("Error: Could not open file {file}");
                continue;
            }
        };
        let fname = Path::new(file)
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or(file.as_str());
        let resp = ureq::post(upload_url)
            .set("accept", "application/json")
            .set("X-Apikey", api_key)
            .set(
                "Content-Disposition",
                &format!("form-data; name=\"file\"; filename=\"{fname}\""),
            )
            .send_bytes(&data)
            .map_err(|e| format!("Error: {e}"))?;

        let body = resp
            .into_string()
            .map_err(|e| format!("Error reading response: {e}"))?;
        println!("\t[+] Response: {body}");
        let parsed: Value = serde_json::from_str(&body).unwrap_or(Value::Null);
        responses.push(parsed);
    }
    Ok(responses)
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().collect();
    if args.len() < 3 {
        eprintln!("Usage: malware_snitch <API_KEY> <FILE1> <FILE2> ...");
        eprintln!("Example: malware_snitch my_api_key file1.txt file2.txt");
        return ExitCode::from(1);
    }
    let api_key = &args[1];
    let files = &args[2..];
    let upload_url =
        std::env::var("VT_UPLOAD_URL").unwrap_or_else(|_| DEFAULT_VT_UPLOAD_URL.to_string());

    if let Err(err) = upload_files(api_key, files, &upload_url) {
        eprintln!("{err}");
        return ExitCode::from(1);
    }
    ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use std::net::TcpListener;

    #[test]
    fn hashes_and_uploads_to_mock_endpoint() {
        let dir = std::env::temp_dir().join("zen_vt_test");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("sample.bin");
        std::fs::write(&file, b"abc").unwrap();

        let hash = calculate_sha256(&file.to_string_lossy()).unwrap();
        assert_eq!(
            hash,
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );

        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        let handle = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let mut req_buf = [0u8; 2048];
            let _ = stream.read(&mut req_buf);
            let body = r#"{"data":"https://example.invalid/upload"}"#;
            let resp = format!(
                "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                body.len(),
                body
            );
            let _ = stream.write_all(resp.as_bytes());
        });

        let url = format!("http://{addr}/files/upload_url");
        let res = upload_files("test-key", &[file.to_string_lossy().into_owned()], &url).unwrap();
        handle.join().unwrap();
        assert_eq!(res.len(), 1);
        assert_eq!(res[0]["data"], "https://example.invalid/upload");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
