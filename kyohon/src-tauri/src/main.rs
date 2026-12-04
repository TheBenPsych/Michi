// Kyōhon for Windows: the same web app as the phone, in a desktop window.
// Rust adds only what the browser engine cannot do on its own:
// saving the progress file, and Japanese speech recognition through Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Emitter;
use tauri_plugin_dialog::DialogExt;

/// Ask where to save the progress file, then write it. Returns false if the learner cancelled.
#[tauri::command]
async fn save_progress(app: tauri::AppHandle, json: String, name: String) -> Result<bool, String> {
    let Some(path) = app.dialog().file().set_file_name(&name).add_filter("Kyohon progress", &["json"]).blocking_save_file() else {
        return Ok(false);
    };
    let path = path.into_path().map_err(|e| e.to_string())?;
    std::fs::write(path, json).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Save any text file the learner exports (word lists for Anki as .txt or .csv) through a Save dialog.
#[tauri::command]
async fn save_text(app: tauri::AppHandle, text: String, name: String, ext: String) -> Result<bool, String> {
    let Some(path) = app.dialog().file().set_file_name(&name).add_filter("Word list", &[ext.as_str()]).blocking_save_file() else {
        return Ok(false);
    };
    let path = path.into_path().map_err(|e| e.to_string())?;
    std::fs::write(path, text).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Download the new Shirube-Setup.exe, start it in quiet mode and close this window.
/// The installer (/P passive, /UPDATE) replaces the app in place, keeps the progress and reopens Shirube (/R).
/// Sends "update-progress" events as [bytes done, bytes total].
#[tauri::command]
async fn install_update(app: tauri::AppHandle, url: String) -> Result<(), String> {
    if !url.starts_with("https://github.com/") {
        return Err("Updates only come from GitHub".into());
    }
    let path = std::env::temp_dir().join("Shirube-Update-Setup.exe");
    let file = path.clone();
    let progress = app.clone();
    tauri::async_runtime::spawn_blocking(move || -> Result<(), String> {
        use std::io::{Read, Write};
        let res = ureq::get(&url).call().map_err(|e| e.to_string())?;
        let total: u64 = res.header("Content-Length").and_then(|v| v.parse().ok()).unwrap_or(0);
        let mut body = res.into_reader();
        let mut out = std::fs::File::create(&file).map_err(|e| e.to_string())?;
        let mut buf = vec![0u8; 64 * 1024];
        let (mut done, mut sent) = (0u64, 0u64);
        loop {
            let n = body.read(&mut buf).map_err(|e| e.to_string())?;
            if n == 0 {
                break;
            }
            out.write_all(&buf[..n]).map_err(|e| e.to_string())?;
            done += n as u64;
            if done - sent > 256 * 1024 || done == total {
                sent = done;
                let _ = progress.emit("update-progress", (done, total));
            }
        }
        if total > 0 && done != total {
            return Err("The download stopped early".into());
        }
        Ok(())
    })
    .await
    .map_err(|e| e.to_string())??;
    std::process::Command::new(&path).args(["/P", "/R", "/UPDATE"]).spawn().map_err(|e| e.to_string())?;
    app.exit(0);
    Ok(())
}

/// True when Windows has Japanese speech recognition installed.
#[tauri::command]
async fn can_listen() -> bool {
    tauri::async_runtime::spawn_blocking(speech::available).await.unwrap_or(false)
}

/// Listen once in Japanese. `expect` holds the answers the lesson is looking for: used when
/// Windows' online dictation is switched off, so recognition still works offline.
#[tauri::command]
async fn listen_ja(expect: Vec<String>) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || speech::listen(expect)).await.map_err(|e| e.to_string())?
}

#[cfg(windows)]
mod speech {
    use windows::core::{Result, HSTRING};
    use windows_collections::IIterable;
    use windows::Foundation::TimeSpan;
    use windows::Globalization::Language;
    use windows::Media::SpeechRecognition::*;

    fn japanese() -> Result<Language> {
        Language::CreateLanguage(&HSTRING::from("ja-JP"))
    }

    pub fn available() -> bool {
        let Ok(langs) = SpeechRecognizer::SupportedGrammarLanguages() else { return false };
        langs.into_iter().any(|l| l.LanguageTag().map(|t| t.to_string().starts_with("ja")).unwrap_or(false))
    }

    pub fn listen(expect: Vec<String>) -> std::result::Result<Vec<String>, String> {
        // Free dictation first, so the learner sees what was really heard. It needs
        // "Online speech recognition" on in Windows privacy settings; without it, fall back
        // to listening for the expected answers, which works offline.
        match recognise(None) {
            Ok(v) => Ok(v),
            Err(_) if !expect.is_empty() => recognise(Some(expect)).map_err(|e| e.message().to_string()),
            Err(e) => Err(e.message().to_string()),
        }
    }

    fn recognise(list: Option<Vec<String>>) -> Result<Vec<String>> {
        let r = SpeechRecognizer::Create(&japanese()?)?;
        if let Some(words) = list {
            let words: Vec<HSTRING> = words.iter().map(HSTRING::from).collect();
            let words: IIterable<HSTRING> = words.into();
            r.Constraints()?.Append(&SpeechRecognitionListConstraint::Create(&words)?)?;
        }
        let compiled = r.CompileConstraintsAsync()?.join()?;
        if compiled.Status()? != SpeechRecognitionResultStatus::Success {
            return Err(windows::core::Error::new(windows::core::HRESULT(-2147467259), "speech recognition failed"));
        }
        let t = r.Timeouts()?;
        t.SetInitialSilenceTimeout(TimeSpan { Duration: 60_000_000 })?;
        t.SetEndSilenceTimeout(TimeSpan { Duration: 9_000_000 })?;
        let res = r.RecognizeAsync()?.join()?;
        if res.Status()? != SpeechRecognitionResultStatus::Success {
            return Err(windows::core::Error::new(windows::core::HRESULT(-2147467259), "speech recognition failed"));
        }
        let mut out = Vec::new();
        if res.Confidence()? != SpeechRecognitionConfidence::Rejected {
            for alt in res.GetAlternates(5)? {
                let text = alt.Text()?.to_string();
                if !text.is_empty() && !out.contains(&text) {
                    out.push(text);
                }
            }
        }
        Ok(out)
    }
}

#[cfg(not(windows))]
mod speech {
    pub fn available() -> bool {
        false
    }
    pub fn listen(_: Vec<String>) -> Result<Vec<String>, String> {
        Err("Speech recognition is only built for Windows".into())
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![save_progress, save_text, can_listen, listen_ja, install_update])
        .run(tauri::generate_context!())
        .expect("error while running Kyohon");
}
