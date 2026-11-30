//! Glue from the front door to `update-service-dumps-rs`: implements `update_service_dumps.py`.

use std::path::Path;
use std::process::ExitCode;

use clap::ArgMatches;
use serde_json::Value;

pub fn run(_command: &str, _matches: &ArgMatches) -> ExitCode {
    let dumps_folder = Path::new("configs").join("dumps");
    let engine_dumps_folder = Path::new("engine")
        .join("services")
        .join("settings")
        .join("dumps")
        .join("main");

    let entries = match std::fs::read_dir(&dumps_folder) {
        Ok(read) => read,
        Err(err) => {
            if err.kind() == std::io::ErrorKind::NotFound {
                eprintln!(
                    "FileNotFoundError: [Errno 2] No such file or directory: '{}'",
                    dumps_folder.display()
                );
            } else {
                eprintln!("OSError: {err}");
            }
            return ExitCode::from(1);
        }
    };

    for entry in entries {
        let entry = match entry {
            Ok(e) => e,
            Err(err) => {
                eprintln!("OSError: {err}");
                return ExitCode::from(1);
            }
        };
        let filename = entry.file_name().to_string_lossy().into_owned();
        if !filename.ends_with(".json") {
            continue;
        }
        let raw_update = match std::fs::read_to_string(entry.path()) {
            Ok(s) => s,
            Err(err) => {
                eprintln!("OSError: {err}");
                return ExitCode::from(1);
            }
        };
        let clean_update = update_service_dumps_rs::port::strip_json_comments(&raw_update);
        let data: Value = match serde_json::from_str(&clean_update) {
            Ok(v) => v,
            Err(err) => {
                eprintln!("json.decoder.JSONDecodeError: {err}");
                return ExitCode::from(1);
            }
        };

        let original_path = engine_dumps_folder.join(&filename);
        if !original_path.exists() {
            println!("Original dump file not found: {}", original_path.display());
            return ExitCode::from(1);
        }

        let raw_original = match std::fs::read_to_string(&original_path) {
            Ok(s) => s,
            Err(err) => {
                eprintln!("OSError: {err}");
                return ExitCode::from(1);
            }
        };
        let clean_original = update_service_dumps_rs::port::strip_json_comments(&raw_original);
        let original_data: Value = match serde_json::from_str(&clean_original) {
            Ok(v) => v,
            Err(err) => {
                eprintln!("json.decoder.JSONDecodeError: {err}");
                return ExitCode::from(1);
            }
        };

        let merged = match update_service_dumps_rs::port::merge_dumps(original_data, data) {
            Ok(v) => v,
            Err(err) => {
                eprintln!("{err}");
                return ExitCode::from(1);
            }
        };

        let serialized = match serde_json::to_string_pretty(&merged) {
            Ok(s) => s,
            Err(err) => {
                eprintln!("TypeError: {err}");
                return ExitCode::from(1);
            }
        };
        if let Err(err) = std::fs::write(&original_path, serialized) {
            eprintln!("OSError: {err}");
            return ExitCode::from(1);
        }
        println!("Updated dump: {filename}");
    }

    ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    #[test]
    fn merges_service_dump_fields_without_clobbering_unrelated_entries() {
        let orig_raw = "// comment\n{\"data\":[{\"id\":\"a\",\"v\":1},{\"id\":\"b\",\"v\":2}]}";
        let patch_raw = "// patch\n{\"data\":[{\"id\":\"b\",\"v\":99}]}";
        let orig: serde_json::Value =
            serde_json::from_str(&update_service_dumps_rs::port::strip_json_comments(orig_raw))
                .unwrap();
        let patch: serde_json::Value =
            serde_json::from_str(&update_service_dumps_rs::port::strip_json_comments(patch_raw))
                .unwrap();
        let merged = update_service_dumps_rs::port::merge_dumps(orig, patch).unwrap();
        assert_eq!(merged["data"].as_array().unwrap().len(), 2);
    }
}
