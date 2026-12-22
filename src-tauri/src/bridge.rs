use serde::{Deserialize, Serialize};
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use std::thread;
use tauri::{AppHandle, Emitter, Manager};

pub const BRIDGE_PORT: u16 = 41937;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct BridgeEntry {
    pub revision: Option<String>,
    pub host: Option<String>,
    pub id: String,
    pub title: String,
    pub username: String,
    pub password: String,
    pub category: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct BridgeCard {
    pub id: String,
    pub title: String,
    pub number: String,
    pub expiry: String,
    pub cvv: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SaveCredentialPayload {
    pub offline: Option<bool>,
    pub base_revision: Option<String>,
    pub operation_id: Option<String>,
    pub title: String,
    pub username: String,
    pub password: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SaveCardPayload {
    pub operation_id: Option<String>,
    pub title: String,
    pub number: String,
    pub expiry: String,
    pub cvv: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SaveSubscriptionPayload {
    pub operation_id: Option<String>,
    pub title: String,
    pub cost: String,
    pub currency: String,
    pub renewal_date: Option<String>,
    pub payment_method: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
pub struct BridgeInfo {
    pub port: u16,
    pub token: String,
}

pub struct BridgeState {
    pub session: crate::session::Session,
    pub token: String,
    pub unlocked: bool,
    pub account_id: String,
    pub pending: std::collections::HashMap<String, std::sync::mpsc::Sender<bool>>,
    pub entries: Vec<BridgeEntry>,
    pub cards: Vec<BridgeCard>,
}

pub type SharedBridgeState = Arc<Mutex<BridgeState>>;

fn generate_token() -> String {
    let mut bytes = [0_u8; 32];
    getrandom::fill(&mut bytes).expect("Operating system randomness unavailable");
    bytes.iter().map(|byte| format!("{byte:02x}")).collect()
}

#[cfg(desktop)]
pub fn load_or_create_token(app: &AppHandle) -> String {
    // Do not create a new plaintext token file if a desktop keyring is unavailable.
    let path = app
        .path()
        .app_data_dir()
        .ok()
        .map(|dir| dir.join("bridge_token"));
    let legacy = path
        .as_ref()
        .and_then(|p| std::fs::read_to_string(p).ok())
        .map(|s| s.trim().to_string())
        .filter(|s| s.len() >= 16);
    if let Ok(entry) = keyring::Entry::new("com.drxendria.aegis", "browser-bridge") {
        match entry.get_password() {
            Ok(token) if !token.is_empty() => {
                if legacy.as_ref() == Some(&token) {
                    if let Some(path) = path {
                        let _ = std::fs::remove_file(path);
                    }
                }
                return token;
            }
            Err(keyring::Error::NoEntry) => {
                let token = legacy.clone().unwrap_or_else(generate_token);
                if entry.set_password(&token).is_ok()
                    && entry.get_password().ok().as_ref() == Some(&token)
                {
                    if let Some(path) = path {
                        let _ = std::fs::remove_file(path);
                    }
                    return token;
                }
            }
            _ => {}
        }
    }
    eprintln!("Aegis desktop keyring unavailable. New pairings are session-only.");
    legacy.unwrap_or_else(generate_token)
}

pub fn start_bridge_server(app: AppHandle, state: SharedBridgeState) {
    thread::spawn(move || {
        let addr = format!("127.0.0.1:{}", BRIDGE_PORT);
        let listener = match TcpListener::bind(&addr) {
            Ok(l) => l,
            Err(e) => {
                eprintln!("[Aegis Bridge] Could not bind {}: {}", addr, e);
                return;
            }
        };

        for stream in listener.incoming().flatten() {
            let st = Arc::clone(&state);
            let app_clone = app.clone();
            thread::spawn(move || {
                handle_client(stream, st, app_clone);
            });
        }
    });
}

fn is_allowed_origin(origin: &str) -> bool {
    origin.starts_with("chrome-extension://") || origin.starts_with("moz-extension://")
}

fn url_decode(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(hex) = std::str::from_utf8(&bytes[i + 1..i + 3]) {
                if let Ok(val) = u8::from_str_radix(hex, 16) {
                    out.push(val);
                    i += 3;
                    continue;
                }
            }
        } else if bytes[i] == b'+' {
            out.push(b' ');
            i += 1;
            continue;
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).to_string()
}

fn extract_query_param(target: &str, key: &str) -> String {
    let Some((_, query)) = target.split_once('?') else {
        return String::new();
    };
    for pair in query.split('&') {
        if let Some((k, v)) = pair.split_once('=') {
            if k == key {
                return url_decode(v);
            }
        }
    }
    String::new()
}

fn domain_matches(entry_host: Option<&str>, host: &str) -> bool {
    let host = host.trim().trim_end_matches('.').to_ascii_lowercase();
    let host = host.strip_prefix("www.").unwrap_or(&host);
    !host.is_empty() && entry_host == Some(host)
}

#[cfg(test)]
mod tests {
    use super::read_request;
    #[test]
    fn only_process_complete_requests() {
        let request = b"POST /save HTTP/1.1\r\nContent-Length: 2\r\n\r\n{}";
        for i in 0..request.len() {
            assert!(read_request(&mut &request[..i]).is_none());
        }
        assert!(read_request(&mut &request[..]).is_some());
    }

    use super::domain_matches;

    #[test]
    fn suggestions_require_the_saved_host() {
        assert!(domain_matches(Some("example.org"), "WWW.Example.org."));
        assert!(!domain_matches(Some("example.org"), "shop.example.org"));
        assert!(!domain_matches(Some("example.org"), "example.net"));
        assert!(!domain_matches(None, "example.org"));
    }
}

fn write_json(stream: &mut TcpStream, status: &str, origin: Option<&str>, body: &str) {
    let cors_header = match origin {
        Some(o) if is_allowed_origin(o) => format!(
            "Access-Control-Allow-Origin: {}\r\nAccess-Control-Allow-Headers: Content-Type, X-Aegis-Token\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nVary: Origin\r\n",
            o
        ),
        _ => String::new(),
    };
    let response = format!(
        "HTTP/1.1 {}\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: {}\r\n{}Connection: close\r\n\r\n{}",
        status,
        body.len(),
        cors_header,
        body
    );
    let _ = stream.write_all(response.as_bytes());
    let _ = stream.flush();
}

fn read_http_request(stream: &mut TcpStream) -> Option<String> {
    stream
        .set_read_timeout(Some(std::time::Duration::from_secs(2)))
        .ok()?;
    read_request(stream)
}

fn read_request(stream: &mut impl Read) -> Option<String> {
    let mut raw = Vec::with_capacity(4096);
    let mut chunk = [0u8; 4096];
    let mut header_end: Option<usize> = None;
    let mut content_length: usize = 0;

    loop {
        match stream.read(&mut chunk) {
            Ok(0) => return None,
            Ok(n) => {
                raw.extend_from_slice(&chunk[..n]);
                if raw.len() > 65536 {
                    return None;
                }
                if header_end.is_none() {
                    if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
                        let end = pos + 4;
                        header_end = Some(end);
                        let header_str = String::from_utf8_lossy(&raw[..pos]);
                        for line in header_str.lines().skip(1) {
                            if let Some((k, v)) = line.split_once(':') {
                                if k.trim().eq_ignore_ascii_case("content-length") {
                                    content_length = v.trim().parse::<usize>().ok()?;
                                }
                            }
                        }
                    }
                }
                if let Some(end) = header_end {
                    let expected = end.checked_add(content_length)?;
                    if expected > 65536 || raw.len() > expected {
                        return None;
                    }
                    if raw.len() == expected {
                        return String::from_utf8(raw).ok();
                    }
                }
            }
            Err(_) => return None,
        }
    }
}

fn save_and_reply(
    app: &AppHandle,
    state: &SharedBridgeState,
    stream: &mut TcpStream,
    origin: Option<&str>,
    event: &str,
    payload: impl Serialize,
    account: &str,
) {
    let request_id = generate_token();
    let (tx, rx) = std::sync::mpsc::channel();
    if let Ok(mut guard) = state.lock() {
        if !guard.unlocked || guard.session.expired() || guard.account_id != account {
            write_json(
                stream,
                "409 Conflict",
                origin,
                r#"{"error":"Vault changed"}"#,
            );
            return;
        }
        guard.pending.insert(request_id.clone(), tx);
    } else {
        return;
    }
    let message = serde_json::json!({
        "requestId": request_id, "accountId": account, "data": payload
    });
    let saved = app.emit(event, message).is_ok()
        && rx.recv_timeout(std::time::Duration::from_secs(15)) == Ok(true);
    if let Ok(mut guard) = state.lock() {
        guard.pending.remove(&request_id);
    }
    if saved {
        write_json(stream, "200 OK", origin, r#"{"ok":true,"committed":true}"#);
    } else {
        write_json(
            stream,
            "503 Service Unavailable",
            origin,
            r#"{"error":"Save not confirmed"}"#,
        );
    }
}

fn handle_client(mut stream: TcpStream, state: SharedBridgeState, app: AppHandle) {
    let _ = stream.set_write_timeout(Some(std::time::Duration::from_secs(3)));
    let Some(req_str) = read_http_request(&mut stream) else {
        return;
    };
    let (header_part, body_part) = match req_str.split_once("\r\n\r\n") {
        Some((h, b)) => (h, b),
        None => (req_str.as_ref(), ""),
    };

    let mut lines = header_part.lines();
    let Some(request_line) = lines.next() else {
        return;
    };
    let mut req_parts = request_line.split_whitespace();
    let method = req_parts.next().unwrap_or("");
    let target = req_parts.next().unwrap_or("/");
    let path = target.split('?').next().unwrap_or("/");

    let mut origin: Option<String> = None;
    let mut provided_token: Option<String> = None;
    for line in lines {
        if let Some((k, v)) = line.split_once(':') {
            let key = k.trim().to_ascii_lowercase();
            let val = v.trim();
            if key == "origin" {
                origin = Some(val.to_string());
            } else if key == "x-aegis-token" {
                provided_token = Some(val.to_string());
            }
        }
    }

    if let Some(ref o) = origin {
        if !is_allowed_origin(o) {
            write_json(
                &mut stream,
                "403 Forbidden",
                None,
                r#"{"error":"Origin not allowed"}"#,
            );
            return;
        }
    }

    if method == "OPTIONS" {
        write_json(&mut stream, "204 No Content", origin.as_deref(), "");
        return;
    }

    if method == "GET" && path == "/health" {
        let (unlocked, account) = state
            .lock()
            .map(|s| {
                let paired = provided_token.as_deref() == Some(s.token.as_str());
                let unlocked = s.unlocked && !s.session.expired();
                (unlocked, (paired && unlocked).then(|| s.account_id.clone()))
            })
            .unwrap_or_default();
        let body = serde_json::json!({
            "ok": true,
            "unlocked": unlocked,
            "accountId": account,
            "protocol": 1,
            "version": env!("CARGO_PKG_VERSION")
        })
        .to_string();
        write_json(&mut stream, "200 OK", origin.as_deref(), &body);
        return;
    }

    let Ok(guard) = state.lock() else {
        write_json(
            &mut stream,
            "500 Internal Server Error",
            origin.as_deref(),
            r#"{"error":"Lock error"}"#,
        );
        return;
    };

    if provided_token.as_deref() != Some(guard.token.as_str()) {
        write_json(
            &mut stream,
            "401 Unauthorized",
            origin.as_deref(),
            r#"{"error":"Invalid pairing token"}"#,
        );
        return;
    }

    if !guard.unlocked || guard.session.expired() {
        write_json(
            &mut stream,
            "423 Locked",
            origin.as_deref(),
            r#"{"error":"Vault is locked"}"#,
        );
        return;
    }

    let account = guard.account_id.clone();
    if method == "POST" {
        if let Ok(body) = serde_json::from_str::<serde_json::Value>(body_part.trim()) {
            if body.get("accountId").and_then(|id| id.as_str()) != Some(account.as_str()) {
                write_json(
                    &mut stream,
                    "409 Conflict",
                    origin.as_deref(),
                    r#"{"error":"Vault changed"}"#,
                );
                return;
            }
        }
    }

    match (method, path) {
        ("GET", "/match") => {
            let host = extract_query_param(target, "host");
            let matches: Vec<&BridgeEntry> = guard
                .entries
                .iter()
                .filter(|e| domain_matches(e.host.as_deref(), &host))
                .collect();
            let body = serde_json::json!({
                "ok": true,
                "host": host,
                "total": guard.entries.len(),
                "accountId": account,
                "entries": matches
            })
            .to_string();
            drop(guard);
            write_json(&mut stream, "200 OK", origin.as_deref(), &body);
        }
        ("GET", "/search") => {
            let q = extract_query_param(target, "q").to_lowercase();
            let iter = guard.entries.iter().filter(|e| {
                q.is_empty()
                    || e.host.as_deref().is_some_and(|h| h.contains(&q))
                    || e.title.to_lowercase().contains(&q)
                    || e.username.to_lowercase().contains(&q)
            });
            let matches: Vec<&BridgeEntry> = if q.is_empty() {
                iter.collect()
            } else {
                iter.take(25).collect()
            };
            let body = serde_json::json!({
                "ok": true,
                "accountId": account,
                "entries": matches
            })
            .to_string();
            drop(guard);
            write_json(&mut stream, "200 OK", origin.as_deref(), &body);
        }
        ("GET", "/cards") => {
            let body = serde_json::json!({
                "ok": true,
                "accountId": account,
                "cards": guard.cards
            })
            .to_string();
            drop(guard);
            write_json(&mut stream, "200 OK", origin.as_deref(), &body);
        }
        ("POST", "/save") => {
            drop(guard);
            match serde_json::from_str::<SaveCredentialPayload>(body_part.trim()) {
                Ok(payload) if !payload.title.trim().is_empty() && !payload.password.is_empty() => {
                    save_and_reply(
                        &app,
                        &state,
                        &mut stream,
                        origin.as_deref(),
                        "bridge-save-credential",
                        payload,
                        &account,
                    );
                }
                _ => {
                    write_json(
                        &mut stream,
                        "400 Bad Request",
                        origin.as_deref(),
                        r#"{"error":"Invalid credential payload"}"#,
                    );
                }
            }
        }
        ("POST", "/save-card") => {
            drop(guard);
            match serde_json::from_str::<SaveCardPayload>(body_part.trim()) {
                Ok(payload) if !payload.number.trim().is_empty() => {
                    save_and_reply(
                        &app,
                        &state,
                        &mut stream,
                        origin.as_deref(),
                        "bridge-save-card",
                        payload,
                        &account,
                    );
                }
                _ => {
                    write_json(
                        &mut stream,
                        "400 Bad Request",
                        origin.as_deref(),
                        r#"{"error":"Invalid card payload"}"#,
                    );
                }
            }
        }
        ("POST", "/save-subscription") => {
            drop(guard);
            match serde_json::from_str::<SaveSubscriptionPayload>(body_part.trim()) {
                Ok(payload)
                    if !payload.title.trim().is_empty() && !payload.cost.trim().is_empty() =>
                {
                    save_and_reply(
                        &app,
                        &state,
                        &mut stream,
                        origin.as_deref(),
                        "bridge-save-subscription",
                        payload,
                        &account,
                    );
                }
                _ => {
                    write_json(
                        &mut stream,
                        "400 Bad Request",
                        origin.as_deref(),
                        r#"{"error":"Invalid subscription payload"}"#,
                    );
                }
            }
        }
        _ => {
            write_json(
                &mut stream,
                "404 Not Found",
                origin.as_deref(),
                r#"{"error":"Not found"}"#,
            );
        }
    }
}
