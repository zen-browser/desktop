//! The Rust port of `update_service_dumps.py`.

#![forbid(unsafe_code)]

use serde_json::{Map, Value};

fn is_marker_dict(obj: &Map<String, Value>) -> bool {
    obj.len() == 1
        && obj.keys().next().is_some_and(|k| {
            matches!(
                k.as_str(),
                "$num" | "$int" | "$tuple" | "$set" | "$bytes" | "$dict"
            )
        })
}

fn as_dict<'a>(v: &'a Value, ctx: &str) -> Result<&'a Map<String, Value>, String> {
    match v {
        Value::Object(obj) if !is_marker_dict(obj) => Ok(obj),
        _ => Err(format!(
            "AttributeError: {ctx} object has no attribute 'get'"
        )),
    }
}

/// Strips full-line `//` comments (matching `JSONWithCommentsDecoder` in `json_with_comments.py`).
pub fn strip_json_comments(text: &str) -> String {
    text.split('\n')
        .filter(|line| !line.trim_start_matches(' ').starts_with("//"))
        .collect::<Vec<_>>()
        .join("\n")
}

/// Port of `merge_dumps` (`update_service_dumps.py:17`).
pub fn merge_dumps(original: Value, updates: Value) -> Result<Value, String> {
    let orig_obj = as_dict(&original, "original")?;
    let upd_obj = as_dict(&updates, "updates")?;

    let remove_ids: Vec<&str> = match upd_obj.get("remove") {
        None => Vec::new(),
        Some(remove_val) => {
            let remove_obj = as_dict(remove_val, "remove")?;
            match remove_obj.get("identifiers") {
                None => Vec::new(),
                Some(Value::Array(arr)) => arr
                    .iter()
                    .map(|v| {
                        v.as_str().ok_or_else(|| {
                            "AttributeError: object has no attribute 'endswith'".to_string()
                        })
                    })
                    .collect::<Result<Vec<_>, _>>()?,
                Some(_) => {
                    return Err("TypeError: identifiers object is not iterable".to_string());
                }
            }
        }
    };

    let entries = match orig_obj.get("data") {
        None => &[][..],
        Some(Value::Array(arr)) => arr.as_slice(),
        Some(_) => return Err("TypeError: data object is not iterable".to_string()),
    };

    let mut merged_data = Vec::new();
    for entry in entries {
        let entry_obj = as_dict(entry, "entry")?;
        let ident_val = entry_obj.get("identifier");
        let mut matched = false;
        for &rid in &remove_ids {
            if let Some(s) = ident_val.and_then(Value::as_str) {
                if s == rid || (rid.ends_with('*') && s.starts_with(&rid[..rid.len() - 1])) {
                    matched = true;
                    break;
                }
            } else if ident_val.is_none() {
                if rid.is_empty() {
                    matched = true;
                    break;
                }
                if rid.ends_with('*') && "".starts_with(&rid[..rid.len() - 1]) {
                    matched = true;
                    break;
                }
            } else if rid.ends_with('*') {
                return Err("AttributeError: object has no attribute 'startswith'".to_string());
            }
        }
        if !matched {
            merged_data.push(entry.clone());
        }
    }

    let mut out = Map::new();
    out.insert("data".to_string(), Value::Array(merged_data));
    for (k, v) in orig_obj {
        if k != "data" {
            out.insert(k.clone(), v.clone());
        }
    }
    let timestamp = upd_obj
        .get("timestamp")
        .or_else(|| orig_obj.get("timestamp"))
        .cloned()
        .unwrap_or(Value::Null);
    out.insert("timestamp".to_string(), timestamp);

    Ok(Value::Object(out))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn merge_dumps_filters_exact_and_wildcard_identifiers() {
        let orig = serde_json::json!({
            "data": [
                {"identifier": "google"},
                {"identifier": "perplexity"},
                {"identifier": "wikipedia"},
                {"identifier": "wikipedia-en"},
                {"identifier": "ebay-us"},
                {"identifier": "ddg"}
            ],
            "timestamp": 100,
            "extra": "keep"
        });
        let upd = serde_json::json!({
            "remove": {
                "identifiers": ["perplexity", "wikipedia", "wikipedia-*", "ebay", "ebay-*"]
            }
        });
        let merged = merge_dumps(orig, upd).unwrap();
        assert_eq!(
            merged,
            serde_json::json!({
                "data": [
                    {"identifier": "google"},
                    {"identifier": "ddg"}
                ],
                "timestamp": 100,
                "extra": "keep"
            })
        );
    }

    #[test]
    fn merge_dumps_overrides_timestamp_and_rejects_non_dicts() {
        let orig = serde_json::json!({"data": [], "timestamp": 1});
        let upd = serde_json::json!({"timestamp": 2});
        assert_eq!(
            merge_dumps(orig, upd).unwrap(),
            serde_json::json!({"data": [], "timestamp": 2})
        );
        assert!(merge_dumps(Value::Null, serde_json::json!({})).is_err());
    }
}
