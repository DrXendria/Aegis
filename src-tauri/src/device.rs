// Only derived account keys are enrolled. Desktop builds have no biometric login path.
#[cfg(target_os = "android")]
pub fn init() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    use tauri::Manager;
    tauri::plugin::Builder::new("devicekeys")
        .setup(|app, api| {
            let handle = api.register_android_plugin("com.drxendria.aegis", "DeviceKeys")?;
            app.manage(handle);
            Ok(())
        })
        .build()
}

#[tauri::command]
pub async fn device_key(
    app: tauri::AppHandle,
    account_id: String,
    action: String,
    value: Option<String>,
) -> Result<Option<String>, String> {
    if account_id.is_empty()
        || account_id.len() > 128
        || !account_id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
    {
        return Err("Invalid account".into());
    }
    let key = format!("aegis.v2.{account_id}");
    let error = "Device key unavailable".to_string();
    if !matches!(action.as_str(), "enroll" | "retrieve" | "remove") {
        return Err(error);
    }
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        let handle = app.state::<tauri::plugin::PluginHandle<tauri::Wry>>();
        let result: serde_json::Value = handle
            .run_mobile_plugin_async(&action, serde_json::json!({"key": key, "value": value}))
            .await
            .map_err(|_| error)?;
        Ok(result
            .get("value")
            .and_then(|v| v.as_str())
            .map(str::to_owned))
    }
    #[cfg(target_os = "ios")]
    {
        use tauri_plugin_keystore::{KeystoreExt, RemoveRequest, RetrieveRequest, StoreRequest};
        let service = app.keystore();
        match action.as_str() {
            "retrieve" => service
                .retrieve(RetrieveRequest { key, prompt: None })
                .await
                .map(|r| r.value)
                .map_err(|_| error),
            "enroll" => service
                .store(StoreRequest {
                    key,
                    value: value.ok_or_else(|| error.clone())?,
                    prompt: None,
                })
                .await
                .map(|_| None)
                .map_err(|_| error),
            _ => service
                .remove(RemoveRequest { key })
                .await
                .map(|_| None)
                .map_err(|_| error),
        }
    }
    #[cfg(desktop)]
    {
        let _ = (app, key, value);
        Err(error)
    }
}
