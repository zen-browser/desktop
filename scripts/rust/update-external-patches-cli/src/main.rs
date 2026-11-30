//! Pure Rust CLI port of `scripts/update_external_patches.py` with parallel downloads.

#![forbid(unsafe_code)]

use std::collections::HashSet;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

use serde_json::Value;

const DEFAULT_BASE_URI: &str = "https://phabricator.services.mozilla.com";

fn strip_json_comments(text: &str) -> String {
    text.split('\n')
        .filter(|line| !line.trim_start_matches(' ').starts_with("//"))
        .collect::<Vec<_>>()
        .join("\n")
}

struct DownloadTask {
    url: String,
    output_file: PathBuf,
    replaces: Vec<(String, String)>,
    require_replace_match: bool,
    log_label: String,
}

fn collect_replaces(patch: &Value) -> Vec<(String, String)> {
    patch
        .get("replaces")
        .and_then(Value::as_object)
        .map(|obj| {
            obj.iter()
                .filter_map(|(k, v)| v.as_str().map(|s| (k.clone(), s.to_string())))
                .collect()
        })
        .unwrap_or_default()
}

fn fetch_bytes(url: &str) -> Result<Vec<u8>, String> {
    let resp = ureq::get(url)
        .call()
        .map_err(|e| format!("Failed request {url}: {e}"))?;
    let mut bytes = Vec::new();
    resp.into_reader()
        .read_to_end(&mut bytes)
        .map_err(|e| format!("Failed reading {url}: {e}"))?;
    Ok(bytes)
}

fn process_download(task: &DownloadTask) -> Result<(), String> {
    println!("{}", task.log_label);
    println!("Downloading patch from {}", task.url);
    let bytes = fetch_bytes(&task.url)?;

    if let Some(parent) = task.output_file.parent()
        && !parent.exists()
    {
        std::fs::create_dir_all(parent).map_err(|e| format!("OSError: {e}"))?;
    }

    if task.replaces.is_empty() {
        std::fs::write(&task.output_file, &bytes).map_err(|e| format!("OSError: {e}"))?;
    } else {
        let mut content = String::from_utf8_lossy(&bytes).into_owned();
        for (find, rep) in &task.replaces {
            if task.require_replace_match && !content.contains(find.as_str()) {
                return Err(format!(
                    "Replace string '{find}' not found in {}",
                    task.output_file.display()
                ));
            }
            content = content.replace(find.as_str(), rep.as_str());
        }
        std::fs::write(&task.output_file, content).map_err(|e| format!("OSError: {e}"))?;
    }
    println!("Patch saved to {}", task.output_file.display());
    Ok(())
}

fn cleanup_unexpected(output_dir: &Path, expected: &HashSet<PathBuf>) -> Result<(), String> {
    let mut stack = vec![output_dir.to_path_buf()];
    while let Some(dir) = stack.pop() {
        for entry in std::fs::read_dir(&dir).map_err(|e| format!("OSError: {e}"))? {
            let entry = entry.map_err(|e| format!("OSError: {e}"))?;
            let path = entry.path();
            if entry
                .file_type()
                .map_err(|e| format!("OSError: {e}"))?
                .is_dir()
            {
                stack.push(path);
            } else if path.extension().and_then(|e| e.to_str()) == Some("patch")
                && !expected.contains(&path)
            {
                println!("Removing unexpected patch file: {}", path.display());
                std::fs::remove_file(&path).map_err(|e| format!("OSError: {e}"))?;
            }
        }
    }
    Ok(())
}

fn run() -> Result<(), String> {
    let cwd = std::env::current_dir().map_err(|e| format!("OSError: {e}"))?;
    let output_dir = cwd.join("src").join("external-patches");
    let base_uri = std::env::var("ZEN_PHAB_BASE_URI").unwrap_or_else(|_| DEFAULT_BASE_URI.into());

    let raw_manifest = std::fs::read_to_string(output_dir.join("manifest.json"))
        .map_err(|e| format!("OSError: {e}"))?;
    let manifest: Vec<Value> = serde_json::from_str(&strip_json_comments(&raw_manifest))
        .map_err(|e| format!("JSONDecodeError: {e}"))?;

    let mut expected_files: HashSet<PathBuf> = HashSet::new();
    let mut tasks: Vec<DownloadTask> = Vec::new();

    for patch in &manifest {
        let kind = patch.get("type").and_then(Value::as_str);
        match kind {
            Some("phabricator") => {
                let phab_ids: Vec<String> = if let Some(id) =
                    patch.get("id").and_then(Value::as_str)
                    && !id.is_empty()
                {
                    vec![id.to_string()]
                } else {
                    patch
                        .get("ids")
                        .and_then(Value::as_array)
                        .map(|arr| {
                            arr.iter()
                                .filter_map(Value::as_str)
                                .map(str::to_string)
                                .collect()
                        })
                        .unwrap_or_default()
                };
                let Some(raw_name) = patch.get("name").and_then(Value::as_str) else {
                    return Err(format!("Patch entry missing 'id' or 'name': {patch}"));
                };
                if phab_ids.is_empty() || raw_name.is_empty() {
                    return Err(format!("Patch entry missing 'id' or 'name': {patch}"));
                }
                let name = raw_name.replace([' ', '.'], "_").to_lowercase();
                let replaces = collect_replaces(patch);
                for phab_id in &phab_ids {
                    let output_file = if phab_ids.len() == 1 {
                        output_dir.join("firefox").join(format!("{name}.patch"))
                    } else {
                        output_dir
                            .join("firefox")
                            .join(&name)
                            .join(format!("{phab_id}.patch"))
                    };
                    expected_files.insert(output_file.clone());
                    tasks.push(DownloadTask {
                        url: format!("{base_uri}/{phab_id}?download=true"),
                        log_label: format!(
                            "Processing Phabricator patch: {phab_id} -> {}",
                            output_file.display()
                        ),
                        output_file,
                        replaces: replaces.clone(),
                        require_replace_match: false,
                    });
                }
            }
            Some("local") => {
                let path = patch
                    .get("path")
                    .and_then(Value::as_str)
                    .unwrap_or_default();
                println!("Local patch: {path}");
                expected_files.insert(output_dir.join(path));
            }
            Some("patch") => {
                let url = patch.get("url").and_then(Value::as_str).unwrap_or_default();
                let dest = patch
                    .get("dest")
                    .and_then(Value::as_str)
                    .unwrap_or_default();
                if url.is_empty() || dest.is_empty() {
                    return Err(format!("Patch entry missing 'url' or 'dest': {patch}"));
                }
                let filename = patch
                    .get("filename")
                    .and_then(Value::as_str)
                    .unwrap_or_else(|| url.rsplit('/').next().unwrap_or("patch"));
                let output_file = output_dir.join(dest).join(filename);
                expected_files.insert(output_file.clone());
                tasks.push(DownloadTask {
                    url: url.to_string(),
                    log_label: format!("Preparing patch: {}", output_file.display()),
                    output_file,
                    replaces: collect_replaces(patch),
                    require_replace_match: true,
                });
            }
            other => {
                return Err(format!("Unknown patch type: {other:?}"));
            }
        }
    }

    let results: Vec<Result<(), String>> = std::thread::scope(|s| {
        let handles: Vec<_> = tasks
            .iter()
            .map(|task| s.spawn(move || process_download(task)))
            .collect();
        handles
            .into_iter()
            .map(|h| {
                h.join()
                    .unwrap_or_else(|_| Err("Worker thread panicked".to_string()))
            })
            .collect()
    });
    for res in results {
        res?;
    }

    cleanup_unexpected(&output_dir, &expected_files)
}

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            println!("Error: {err}");
            ExitCode::from(1)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn strips_json_comments_like_python_decoder() {
        let raw = "// header\n[\n  // comment\n  {\"type\": \"local\", \"path\": \"a.patch\"}\n]\n";
        let parsed: Vec<Value> = serde_json::from_str(&strip_json_comments(raw)).unwrap();
        assert_eq!(parsed.len(), 1);
        assert_eq!(parsed[0]["path"], "a.patch");
    }
}
