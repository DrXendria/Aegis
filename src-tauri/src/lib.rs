mod bridge;

use bridge::{BridgeCard, BridgeEntry, BridgeInfo, BridgeState, SharedBridgeState, BRIDGE_PORT};
use std::sync::{Arc, Mutex};
use tauri::{Manager, State};

fn sanitize_filename(filename: &str) -> Result<String, String> {
    std::path::Path::new(filename)
        .file_name()
        .and_then(|n| n.to_str())
        .map(|s| s.to_string())
        .ok_or_else(|| "Invalid filename".to_string())
}

#[tauri::command]
fn read_local_file(app: tauri::AppHandle, filename: String) -> Result<Option<String>, String> {
    let safe_name = sanitize_filename(&filename)?;
    let data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let file_path = data_dir.join(&safe_name);

    match std::fs::read_to_string(&file_path) {
        Ok(content) => Ok(Some(content)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn write_local_file(
    app: tauri::AppHandle,
    filename: String,
    content: String,
    preserve_backup: bool,
) -> Result<String, String> {
    let safe_name = sanitize_filename(&filename)?;
    let data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&data_dir).map_err(|e| e.to_string())?;

    replace_file(&data_dir, &safe_name, &content, preserve_backup).map_err(|e| e.to_string())?;
    Ok(data_dir.join(safe_name).to_string_lossy().to_string())
}

fn replace_file(
    data_dir: &std::path::Path,
    safe_name: &str,
    content: &str,
    preserve_backup: bool,
) -> std::io::Result<()> {
    use std::io::Write;
    let target_path = data_dir.join(safe_name);
    let tmp_path = data_dir.join(format!("{}.tmp", safe_name));
    let bak_path = data_dir.join(format!("{}.bak", safe_name));

    // Preserve previous healthy version as .bak before replacing
    if !preserve_backup && target_path.exists() {
        let backup_tmp = data_dir.join(format!("{}.bak.tmp", safe_name));
        std::fs::copy(&target_path, &backup_tmp)?;
        std::fs::rename(backup_tmp, &bak_path)?;
    }

    // Atomic write: write to .tmp then rename over target
    let mut file = std::fs::File::create(&tmp_path)?;
    file.write_all(content.as_bytes())?;
    file.sync_all()?;
    drop(file);
    std::fs::rename(&tmp_path, &target_path)?;

    Ok(())
}

#[tauri::command]
fn delete_local_file(app: tauri::AppHandle, filename: String) -> Result<(), String> {
    let safe_name = sanitize_filename(&filename)?;
    let data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    // Keep the primary until all disposable copies have been removed.
    for suffix in [".tmp", ".bak.tmp", ".bak", ""] {
        match std::fs::remove_file(data_dir.join(format!("{safe_name}{suffix}"))) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e.to_string()),
        }
    }
    Ok(())
}

#[tauri::command]
fn get_vault_data_dir(app: tauri::AppHandle) -> Result<String, String> {
    let data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    Ok(data_dir.to_string_lossy().to_string())
}

#[tauri::command]
fn save_encrypted_backup(
    app: tauri::AppHandle,
    filename: String,
    content: String,
) -> Result<String, String> {
    let safe_name = sanitize_filename(&filename)?;

    let base_dir = app
        .path()
        .document_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|e| e.to_string())?;

    let backup_dir = base_dir.join("Aegis-Backups");
    std::fs::create_dir_all(&backup_dir).map_err(|e| e.to_string())?;

    let file_path = backup_dir.join(safe_name);
    use std::io::Write;
    let mut file = std::fs::File::create_new(&file_path).map_err(|e| e.to_string())?;
    file.write_all(content.as_bytes()).and_then(|_| file.sync_all()).map_err(|e| e.to_string())?;

    Ok(file_path.to_string_lossy().to_string())
}

#[tauri::command]
fn get_bridge_info(state: State<SharedBridgeState>) -> Result<BridgeInfo, String> {
    let guard = state.lock().map_err(|_| "Bridge lock failed".to_string())?;
    Ok(BridgeInfo {
        port: BRIDGE_PORT,
        token: guard.token.clone(),
    })
}

#[tauri::command]
fn sync_bridge_vault(
    state: State<SharedBridgeState>,
    account_id: String,
    entries: Vec<BridgeEntry>,
    cards: Option<Vec<BridgeCard>>,
) -> Result<(), String> {
    let mut guard = state.lock().map_err(|_| "Bridge lock failed".to_string())?;
    guard.account_id = account_id;
    guard.entries = entries;
    if let Some(card_list) = cards {
        guard.cards = card_list;
    }
    guard.unlocked = true;
    Ok(())
}

#[tauri::command]
fn confirm_bridge_save(state: State<SharedBridgeState>, request_id: String, saved: bool) {
    if let Ok(mut guard) = state.lock() {
        if let Some(tx) = guard.pending.remove(&request_id) {
            let _ = tx.send(saved);
        }
    }
}

#[tauri::command]
fn clear_bridge_vault(state: State<SharedBridgeState>) -> Result<(), String> {
    let mut guard = state.lock().map_err(|_| "Bridge lock failed".to_string())?;
    guard.entries.clear();
    guard.cards.clear();
    guard.account_id.clear();
    guard.pending.clear();
    guard.unlocked = false;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[allow(unused_mut)]
    let mut builder = tauri::Builder::default();

    #[cfg(any(target_os = "android", target_os = "ios"))]
    {
        builder = builder.plugin(tauri_plugin_biometric::init());
        builder = builder.plugin(tauri_plugin_haptics::init());
    }

    builder
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let handle = app.handle().clone();
            let token = bridge::load_or_create_token(&handle);
            let shared: SharedBridgeState = Arc::new(Mutex::new(BridgeState {
                token,
                unlocked: false,
                account_id: String::new(),
                pending: Default::default(),
                entries: Vec::new(),
                cards: Vec::new(),
            }));
            app.manage(Arc::clone(&shared));
            bridge::start_bridge_server(handle, shared);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            read_local_file,
            write_local_file,
            delete_local_file,
            get_vault_data_dir,
            save_encrypted_backup,
            get_bridge_info,
            sync_bridge_vault,
            confirm_bridge_save,
            clear_bridge_vault
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::replace_file;
    use std::fs;

    #[test]
    fn repair_preserves_good_backup_then_resumes_rotation() -> std::io::Result<()> {
        let dir = std::env::temp_dir().join(format!("aegis-repair-{}", std::process::id()));
        fs::create_dir(&dir)?;
        let backup = dir.join("vault.bak");
        fs::write(dir.join("vault"), "broken")?;
        fs::write(&backup, "good")?;
        replace_file(&dir, "vault", "repaired", true)?;
        assert_eq!(fs::read_to_string(&backup)?, "good");
        replace_file(&dir, "vault", "new", false)?;
        assert_eq!(fs::read_to_string(&backup)?, "repaired");
        assert_eq!(fs::read_to_string(dir.join("vault"))?, "new");
        fs::remove_dir_all(dir)
    }
}
