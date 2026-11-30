//! Pure Rust CLI port of `scripts/copy_language_pack.py`.

#![forbid(unsafe_code)]

use std::path::{Path, PathBuf};
use std::process::ExitCode;

const BROWSER_LOCALES: &str = "engine/browser/locales";

fn get_language_code(lang_id: &str) -> Result<String, String> {
    let language_maps_path = Path::new("locales").join("language-maps");
    if !language_maps_path.exists() {
        return Ok(lang_id.to_string());
    }
    let content =
        std::fs::read_to_string(&language_maps_path).map_err(|e| format!("OSError: {e}"))?;
    let prefix = format!("{lang_id}:");
    for line in content.lines() {
        if line.starts_with(&prefix)
            && let Some((_, mapped)) = line.split_once(':')
        {
            return Ok(mapped.trim().to_string());
        }
    }
    Ok(lang_id.to_string())
}

fn walk_and_copy(src_base: &Path, root: &Path, dst_base: &Path) -> Result<(), String> {
    let entries = std::fs::read_dir(root).map_err(|e| format!("OSError: {e}"))?;
    let mut subdirs: Vec<PathBuf> = Vec::new();
    let mut files: Vec<(String, PathBuf)> = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|e| format!("OSError: {e}"))?;
        let path = entry.path();
        let ft = entry.file_type().map_err(|e| format!("OSError: {e}"))?;
        if ft.is_dir() {
            subdirs.push(path);
        } else {
            files.push((entry.file_name().to_string_lossy().into_owned(), path));
        }
    }

    let rel = root
        .strip_prefix(src_base)
        .map_err(|e| format!("OSError: {e}"))?;
    let (mkdir_root, dest_root) = if rel.as_os_str().is_empty() {
        (dst_base.to_path_buf(), dst_base.join("."))
    } else {
        let p = dst_base.join(rel);
        (p.clone(), p)
    };
    std::fs::create_dir_all(&mkdir_root).map_err(|e| format!("OSError: {e}"))?;

    for (name, src_file) in files {
        let dest_file = dest_root.join(name);
        println!(
            "\tCopying {} to {}",
            src_file.display(),
            dest_file.display()
        );
        std::fs::copy(&src_file, &dest_file).map_err(|e| format!("OSError: {e}"))?;
    }

    for dir in subdirs {
        walk_and_copy(src_base, &dir, dst_base)?;
    }
    Ok(())
}

fn copy_files(source: &str, destination: &str) -> Result<(), String> {
    let src_path = Path::new(source);
    if !src_path.exists() {
        return Err(format!("Source path '{source}' does not exist."));
    }
    if src_path.is_dir() {
        walk_and_copy(src_path, src_path, Path::new(destination))?;
    }
    Ok(())
}

fn remove_zen_files(dir: &Path) -> Result<(), String> {
    let entries = std::fs::read_dir(dir).map_err(|e| format!("OSError: {e}"))?;
    for entry in entries {
        let entry = entry.map_err(|e| format!("OSError: {e}"))?;
        let path = entry.path();
        if entry
            .file_type()
            .map_err(|e| format!("OSError: {e}"))?
            .is_dir()
        {
            remove_zen_files(&path)?;
        } else if entry
            .file_name()
            .to_str()
            .is_some_and(|n| n.starts_with("zen"))
        {
            std::fs::remove_file(&path).map_err(|e| format!("OSError: {e}"))?;
        }
    }
    Ok(())
}

fn copy_browser_locales(lang_id: &str) -> Result<(), String> {
    let lang_code = get_language_code(lang_id)?;
    let lang_path = Path::new(BROWSER_LOCALES).join(&lang_code);

    std::fs::create_dir_all(&lang_path).map_err(|e| format!("OSError: {e}"))?;
    println!("Creating directory: {}", lang_path.display());

    let lang_path_str = lang_path.to_string_lossy().into_owned();
    if lang_id == "en-US" {
        remove_zen_files(&lang_path)?;
        copy_files("./locales/en-US/browser/", &lang_path_str)?;
        return Ok(());
    }

    if lang_path.exists() {
        std::fs::remove_dir_all(&lang_path).map_err(|e| format!("OSError: {e}"))?;
    }

    let source_path = format!("./locales/{lang_id}/");
    copy_files(&source_path, &lang_path_str)
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().collect();
    if args.len() != 2 {
        println!("Usage: python script.py <LANG>");
        return ExitCode::from(1);
    }
    let lang = &args[1];
    println!("Copying language pack for {lang}");
    if let Err(err) = copy_browser_locales(lang) {
        println!("Error: {err}");
        return ExitCode::from(1);
    }
    ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn copy_browser_locales_handles_nb_and_en_us() {
        let base = std::env::temp_dir().join("zen_copy_lang_cli_test");
        let _ = std::fs::remove_dir_all(&base);
        std::fs::create_dir_all(base.join("locales/nb")).unwrap();
        std::fs::create_dir_all(base.join("locales/en-US/browser")).unwrap();
        std::fs::create_dir_all(base.join("engine/browser/locales/en-US")).unwrap();
        std::fs::write(base.join("locales/language-maps"), "nb:nb-NO\n").unwrap();
        std::fs::write(base.join("locales/nb/test.ftl"), "hello\n").unwrap();
        std::fs::write(base.join("locales/en-US/browser/a.ftl"), "a\n").unwrap();
        std::fs::write(base.join("engine/browser/locales/en-US/zen-x.ftl"), "old\n").unwrap();
        std::fs::write(base.join("engine/browser/locales/en-US/keep.ftl"), "keep\n").unwrap();

        let prev = std::env::current_dir().unwrap();
        std::env::set_current_dir(&base).unwrap();
        let res_nb = copy_browser_locales("nb");
        let res_en = copy_browser_locales("en-US");
        std::env::set_current_dir(prev).unwrap();

        res_nb.unwrap();
        res_en.unwrap();
        assert!(base.join("engine/browser/locales/nb-NO/test.ftl").exists());
        assert!(base.join("engine/browser/locales/en-US/a.ftl").exists());
        assert!(!base.join("engine/browser/locales/en-US/zen-x.ftl").exists());
        assert!(base.join("engine/browser/locales/en-US/keep.ftl").exists());
        let _ = std::fs::remove_dir_all(&base);
    }
}
