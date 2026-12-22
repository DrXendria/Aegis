#[cfg(desktop)]
mod bridge;
#[cfg(desktop)]
mod crypto;
#[cfg(mobile)]
mod device;
#[cfg(desktop)]
mod session;
mod storage;

#[cfg(desktop)]
use bridge::{BridgeCard, BridgeEntry, BridgeInfo, BridgeState, SharedBridgeState, BRIDGE_PORT};
#[cfg(desktop)]
use std::sync::{Arc, Mutex};
use tauri::Manager;
#[cfg(desktop)]
use tauri::State;

#[tauri::command]
fn desktop_crypto() -> bool {
    cfg!(desktop)
}

fn sanitize_filename(filename: &str) -> Result<String, String> {
    std::path::Path::new(filename)
        .file_name()
        .and_then(|n| n.to_str())
        .map(|s| s.to_string())
        .ok_or_else(|| "Invalid filename".to_string())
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

    let file_path = backup_dir.join(&safe_name);
    storage::create_backup(&backup_dir, &safe_name, &content).map_err(|e| e.to_string())?;
    Ok(file_path.to_string_lossy().to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn get_bridge_info(
    session_id: String,
    state: State<SharedBridgeState>,
) -> Result<BridgeInfo, String> {
    let mut guard = state.lock().map_err(|_| "Bridge lock failed".to_string())?;
    guard.lock_vault();
    guard.session.begin(session_id);
    Ok(BridgeInfo {
        port: BRIDGE_PORT,
        token: guard.token.clone(),
    })
}

#[cfg(desktop)]
#[tauri::command]
fn sync_bridge_vault(
    state: State<SharedBridgeState>,
    session_id: String,
    account_id: String,
    entries: Vec<BridgeEntry>,
    cards: Option<Vec<BridgeCard>>,
) -> Result<(), String> {
    let mut guard = state.lock().map_err(|_| "Bridge lock failed".to_string())?;
    if !guard.session.valid(&session_id) {
        return Err("Inactive session".into());
    }
    guard.account_id = account_id;
    guard.entries = entries;
    if let Some(card_list) = cards {
        guard.cards = card_list;
    }
    guard.unlocked = true;
    Ok(())
}

#[cfg(desktop)]
#[tauri::command]
fn confirm_bridge_save(state: State<SharedBridgeState>, request_id: String, saved: bool) {
    if let Ok(mut guard) = state.lock() {
        if let Some(tx) = guard.pending.remove(&request_id) {
            let _ = tx.send(saved);
        }
    }
}

#[cfg(desktop)]
#[tauri::command]
fn clear_bridge_vault(session_id: String, state: State<SharedBridgeState>) -> Result<(), String> {
    let mut guard = state.lock().map_err(|_| "Bridge lock failed".to_string())?;
    if guard.session.id.as_deref() == Some(&session_id) {
        guard.lock_vault();
    }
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

    #[cfg(target_os = "android")]
    {
        builder = builder.plugin(device::init());
    }
    #[cfg(target_os = "ios")]
    {
        builder = builder.plugin(tauri_plugin_keystore::init());
    }
    let builder = builder
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            app.manage(storage::Store::open(app.path().app_data_dir()?)?);
            #[cfg(desktop)]
            {
                let handle = app.handle().clone();
                let token = bridge::load_or_create_token(&handle);
                let shared: SharedBridgeState = Arc::new(Mutex::new(BridgeState {
                    token,
                    session: Default::default(),
                    unlocked: false,
                    account_id: String::new(),
                    pending: Default::default(),
                    entries: Vec::new(),
                    cards: Vec::new(),
                }));
                app.manage(Arc::clone(&shared));
                session::monitor(handle.clone(), Arc::clone(&shared));
                bridge::start_bridge_server(handle, shared);
            }
            Ok(())
        });
    #[cfg(mobile)]
    let builder = builder.invoke_handler(tauri::generate_handler![
        device::device_key,
        desktop_crypto,
        storage::read_local_file,
        storage::write_local_file,
        storage::commit_account_change,
        get_vault_data_dir,
        save_encrypted_backup
    ]);
    #[cfg(desktop)]
    let builder = builder.invoke_handler(tauri::generate_handler![
        session::heartbeat,
        crypto::vault_crypto,
        desktop_crypto,
        storage::read_local_file,
        storage::write_local_file,
        storage::commit_account_change,
        get_vault_data_dir,
        save_encrypted_backup,
        get_bridge_info,
        sync_bridge_vault,
        confirm_bridge_save,
        clear_bridge_vault
    ]);
    builder
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
