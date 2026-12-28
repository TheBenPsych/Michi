// Kyōhon for Windows: the same web app as the phone, in a desktop window.
// Rust adds only what the browser engine cannot do on its own:
// saving the progress file, and Japanese speech recognition through Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Emitter, Manager};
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

/// Where the downloaded voices live: one file per line, and a "done" folder naming the finished bundles.
fn voice_dir(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("voice");
    std::fs::create_dir_all(dir.join("done")).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn plain_name(s: &str) -> bool {
    !s.is_empty() && !s.starts_with('.') && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.'))
}

/// The voice bundles already on this computer.
#[tauri::command]
async fn voices_done(app: tauri::AppHandle) -> Result<Vec<String>, String> {
    let list = std::fs::read_dir(voice_dir(&app)?.join("done")).map_err(|e| e.to_string())?;
    Ok(list.flatten().map(|f| f.file_name().to_string_lossy().into_owned()).collect())
}

/// One line's recordings, as raw bytes. Fails when the line has not been downloaded yet.
#[tauri::command]
async fn read_voice(app: tauri::AppHandle, id: String) -> Result<tauri::ipc::Response, String> {
    if !plain_name(&id) {
        return Err("Bad name".into());
    }
    let bytes = std::fs::read(voice_dir(&app)?.join(format!("{id}.pack"))).map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(bytes))
}

static STOP_VOICES: AtomicBool = AtomicBool::new(false);

#[tauri::command]
async fn stop_voices() {
    STOP_VOICES.store(true, Ordering::Relaxed);
}

/// Download one voice bundle (scripts/voice-bundles.mjs) and unpack it into one file per line.
/// Sends "voices-progress" events with the bytes done.
#[tauri::command]
async fn get_voices(app: tauri::AppHandle, url: String, name: String, size: u64) -> Result<(), String> {
    if !url.starts_with("https://github.com/") || !plain_name(&name) {
        return Err("Bad bundle".into());
    }
    let dir = voice_dir(&app)?;
    STOP_VOICES.store(false, Ordering::Relaxed);
    tauri::async_runtime::spawn_blocking(move || unpack_voices(&app, &url, &dir, &name, size)).await.map_err(|e| e.to_string())?
}

fn unpack_voices(app: &tauri::AppHandle, url: &str, dir: &std::path::Path, name: &str, size: u64) -> Result<(), String> {
    use std::io::Read;
    let res = ureq::get(url).call().map_err(|e| e.to_string())?;
    let mut body = std::io::BufReader::with_capacity(256 * 1024, res.into_reader());
    let mut take = |n: usize| -> Result<Vec<u8>, String> {
        let mut b = vec![0u8; n];
        body.read_exact(&mut b).map_err(|_| "The download stopped early".to_string())?;
        Ok(b)
    };
    if take(4)? != b"SHV1" {
        return Err("Not a voice bundle".into());
    }
    let (mut done, mut sent) = (4u64, 0u64);
    while done < size {
        if STOP_VOICES.load(Ordering::Relaxed) {
            return Err("stopped".into());
        }
        let n = take(2)?;
        let id = String::from_utf8(take(u16::from_be_bytes([n[0], n[1]]) as usize)?).map_err(|e| e.to_string())?;
        let l = take(4)?;
        let len = u32::from_be_bytes([l[0], l[1], l[2], l[3]]) as usize;
        if !plain_name(&id) || len > 32 * 1024 * 1024 {
            return Err("Broken voice bundle".into());
        }
        // Written beside and renamed, so a lesson never reads half a file.
        let part = dir.join(format!("{id}.part"));
        std::fs::write(&part, take(len)?).map_err(|e| e.to_string())?;
        std::fs::rename(&part, dir.join(format!("{id}.pack"))).map_err(|e| e.to_string())?;
        done += 6 + id.len() as u64 + len as u64;
        if done - sent > 1024 * 1024 || done >= size {
            sent = done;
            let _ = app.emit("voices-progress", done);
        }
    }
    if done != size {
        return Err("Broken voice bundle".into());
    }
    std::fs::write(dir.join("done").join(name), b"").map_err(|e| e.to_string())
}

/// Open a website in the default browser.
#[tauri::command]
async fn open_link(url: String) -> Result<(), String> {
    if !url.starts_with("https://") {
        return Err("Only web pages can be opened".into());
    }
    std::process::Command::new("rundll32").args(["url.dll,FileProtocolHandler", &url]).spawn().map(|_| ()).map_err(|e| e.to_string())
}

/// True when Windows has Japanese speech recognition installed.
#[tauri::command]
async fn can_listen() -> bool {
    tauri::async_runtime::spawn_blocking(speech::available).await.unwrap_or(false)
}

/// Listen once in Japanese. `expect` holds the answers the lesson is looking for: used when
/// Windows' online dictation is switched off, so recognition still works offline.
/// Sends "mic" events while it listens: "ready", "voice" (a voice is coming in) and "end".
#[tauri::command]
async fn listen_ja(app: tauri::AppHandle, expect: Vec<String>) -> Result<Vec<String>, String> {
    let tell = move |state: &'static str| {
        let _ = app.emit("mic", state);
    };
    tauri::async_runtime::spawn_blocking(move || speech::listen(expect, tell)).await.map_err(|e| e.to_string())?
}

#[cfg(windows)]
mod speech {
    use windows::core::{Result, HSTRING};
    use windows_collections::IIterable;
    use windows::Foundation::{TimeSpan, TypedEventHandler};
    use windows::Globalization::Language;
    use windows::Media::SpeechRecognition::*;

    fn japanese() -> Result<Language> {
        Language::CreateLanguage(&HSTRING::from("ja-JP"))
    }

    pub fn available() -> bool {
        let Ok(langs) = SpeechRecognizer::SupportedGrammarLanguages() else { return false };
        langs.into_iter().any(|l| l.LanguageTag().map(|t| t.to_string().starts_with("ja")).unwrap_or(false))
    }

    pub fn listen(expect: Vec<String>, tell: impl Fn(&'static str) + Clone + Send + Sync + 'static) -> std::result::Result<Vec<String>, String> {
        // Free dictation first, so the learner sees what was really heard. It needs
        // "Online speech recognition" on in Windows privacy settings; without it, fall back
        // to listening for the expected answers, which works offline.
        match recognise(None, tell.clone()) {
            Ok(v) => Ok(v),
            Err(_) if !expect.is_empty() => recognise(Some(expect), tell).map_err(|e| e.message().to_string()),
            Err(e) => Err(e.message().to_string()),
        }
    }

    fn recognise(list: Option<Vec<String>>, tell: impl Fn(&'static str) + Send + Sync + 'static) -> Result<Vec<String>> {
        let r = SpeechRecognizer::Create(&japanese()?)?;
        r.StateChanged(&TypedEventHandler::<SpeechRecognizer, SpeechRecognizerStateChangedEventArgs>::new(move |_, e| {
            if let Some(e) = e.as_ref() {
                match e.State()? {
                    SpeechRecognizerState::Capturing => tell("ready"),
                    SpeechRecognizerState::SpeechDetected => tell("voice"),
                    SpeechRecognizerState::Processing => tell("end"),
                    _ => {}
                }
            }
            Ok(())
        }))?;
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
    pub fn listen(_: Vec<String>, _: impl Fn(&'static str)) -> Result<Vec<String>, String> {
        Err("Speech recognition is only built for Windows".into())
    }
}

fn main() {
    // An installed update leaves its setup file behind.
    let _ = std::fs::remove_file(std::env::temp_dir().join("Shirube-Update-Setup.exe"));
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![save_progress, save_text, can_listen, listen_ja, install_update, voices_done, read_voice, get_voices, stop_voices, open_link])
        .run(tauri::generate_context!())
        .expect("error while running Kyohon");
}
