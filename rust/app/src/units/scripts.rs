//! Glue from the front door to `scripts-rs`: implements `scripts/build_tokens.mjs`.

use std::path::Path;
use std::process::ExitCode;

use clap::ArgMatches;
use serde_json::Value;

fn read_or_empty(path: &Path) -> String {
    std::fs::read_to_string(path).unwrap_or_default()
}

fn format_list<'a>(names: impl IntoIterator<Item = &'a str>) -> String {
    names
        .into_iter()
        .map(|name| format!("  {name}"))
        .collect::<Vec<_>>()
        .join("\n")
}

fn str_list(val: &Value, key: &str) -> Vec<String> {
    val.get(key)
        .and_then(Value::as_array)
        .map(|arr| {
            arr.iter()
                .filter_map(Value::as_str)
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default()
}

fn print_error_and_exit(err: &str) -> ExitCode {
    if err.starts_with("Error:") || err.starts_with("TypeError:") || err.starts_with("SyntaxError:")
    {
        eprintln!("{err}");
    } else {
        eprintln!("Error: {err}");
    }
    ExitCode::from(1)
}

pub fn run(_command: &str, _matches: &ArgMatches) -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();

    if let Some(pos) = args.iter().position(|a| a == "--from-studio") {
        let source = args
            .get(pos + 1)
            .filter(|s| !s.is_empty() && !s.starts_with("--"))
            .map(|s| Value::String(s.clone()));
        let report = match scripts_rs::port::import_studio_tokens(source) {
            Ok(v) => v,
            Err(e) => return print_error_and_exit(&e),
        };
        let changed = str_list(&report, "changed");
        let added = str_list(&report, "added");
        let missing = str_list(&report, "missing");
        let ignored: Vec<String> = report
            .get("ignored")
            .and_then(Value::as_array)
            .map(|arr| {
                arr.iter()
                    .filter_map(|item| {
                        let name = item.get("name")?.as_str()?;
                        let reason = item.get("reason")?.as_str()?;
                        Some(format!("{name}: {reason}"))
                    })
                    .collect()
            })
            .unwrap_or_default();

        if changed.is_empty() && added.is_empty() {
            println!("No tokens changed in Tokens Studio.");
        }
        if !changed.is_empty() {
            println!(
                "Updated {} token(s):\n{}",
                changed.len(),
                format_list(changed.iter().map(String::as_str))
            );
        }
        if !added.is_empty() {
            println!(
                "\nAdded {} new token(s):\n{}",
                added.len(),
                format_list(added.iter().map(String::as_str))
            );
        }
        if !ignored.is_empty() {
            println!(
                "\nIgnored {} token(s) from Tokens Studio:\n{}",
                ignored.len(),
                format_list(ignored.iter().map(String::as_str))
            );
        }
        if !missing.is_empty() {
            println!(
                "\n{} token(s) are in code but not in Tokens Studio. Create them there, or import src/zen/tokens/tokens-studio.json:\n{}",
                missing.len(),
                format_list(missing.iter().map(String::as_str))
            );
        }
    }

    let css = match scripts_rs::port::build_tokens_css() {
        Ok(s) => s,
        Err(e) => return print_error_and_exit(&e),
    };
    let studio_val = match scripts_rs::port::build_studio_file() {
        Ok(v) => v,
        Err(e) => return print_error_and_exit(&e),
    };
    let studio = studio_val.as_str().unwrap_or_default().to_string();

    let output_path = scripts_rs::port::output_css_path();
    let studio_path = scripts_rs::port::studio_file_path();
    let outputs = [(&output_path, css), (&studio_path, studio)];

    if args.iter().any(|a| a == "--check") {
        let stale: Vec<String> = outputs
            .iter()
            .filter(|(path, text)| read_or_empty(path) != *text)
            .map(|(path, _)| path.to_string_lossy().into_owned())
            .collect();
        if !stale.is_empty() {
            eprintln!(
                "Out of date: {}\nRun `npm run tokens` and commit the result.",
                stale.join(", ")
            );
            return ExitCode::from(1);
        }
    } else {
        for (path, text) in outputs {
            if let Some(parent) = path.parent()
                && let Err(e) = std::fs::create_dir_all(parent)
            {
                return print_error_and_exit(&e.to_string());
            }
            if let Err(e) = std::fs::write(path, text) {
                return print_error_and_exit(&e.to_string());
            }
        }
    }

    ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn formats_token_lists_with_two_space_indent() {
        assert_eq!(format_list(["--a", "--b"]), "  --a\n  --b");
        assert_eq!(str_list(&serde_json::json!({"changed": ["x"]}), "changed"), vec!["x"]);
    }
}
