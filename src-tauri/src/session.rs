//! Shared session expiry for the WebView and the local browser bridge.
use crate::bridge::{BridgeState, SharedBridgeState};
use std::time::{Duration, SystemTime};
use tauri::{AppHandle, Emitter};

#[derive(Default)]
pub struct Session {
    pub id: Option<String>,
    heartbeat: Option<SystemTime>,
}

impl Session {
    pub fn begin(&mut self, id: String) {
        self.id = Some(id);
        self.heartbeat = Some(SystemTime::now());
    }
    pub fn valid(&self, id: &str) -> bool {
        self.id.as_deref() == Some(id) && !self.expired()
    }
    pub fn expired(&self) -> bool {
        self.heartbeat.is_some_and(|last| {
            last.elapsed()
                .map_or(true, |d| d >= Duration::from_secs(20))
        })
    }
}

impl BridgeState {
    pub fn lock_vault(&mut self) {
        self.entries.clear();
        self.cards.clear();
        self.account_id.clear();
        self.pending.clear();
        self.unlocked = false;
        self.session = Session::default();
    }
}

#[tauri::command]
pub fn heartbeat(state: tauri::State<SharedBridgeState>, session_id: String) -> bool {
    let Ok(mut vault) = state.lock() else {
        return false;
    };
    if !vault.session.valid(&session_id) {
        return false;
    }
    vault.session.heartbeat = Some(SystemTime::now());
    true
}

#[cfg(target_os = "linux")]
fn screen_locked() -> bool {
    use dbus::blocking::{stdintf::org_freedesktop_dbus::Properties, Connection};
    let Ok(bus) = Connection::new_system() else {
        return false;
    };
    let session = bus.with_proxy(
        "org.freedesktop.login1",
        "/org/freedesktop/login1/session/auto",
        Duration::from_millis(500),
    );
    session
        .get::<bool>("org.freedesktop.login1.Session", "LockedHint")
        .unwrap_or(false)
}

#[cfg(target_os = "windows")]
fn screen_locked() -> bool {
    use windows_sys::Win32::System::StationsAndDesktops::*;
    // A secure desktop is inaccessible to the application. Never switch desktops.
    unsafe {
        let desk = OpenInputDesktop(0, 0, DESKTOP_SWITCHDESKTOP);
        if desk.is_null() {
            return true;
        }
        CloseDesktop(desk);
        false
    }
}

#[cfg(target_os = "macos")]
fn screen_locked() -> bool {
    use std::ffi::c_void;
    type Ref = *const c_void;
    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGSessionCopyCurrentDictionary() -> Ref;
    }
    #[link(name = "CoreFoundation", kind = "framework")]
    extern "C" {
        fn CFStringCreateWithCString(
            allocator: Ref,
            text: *const std::ffi::c_char,
            encoding: u32,
        ) -> Ref;
        fn CFDictionaryGetValue(dict: Ref, key: Ref) -> Ref;
        static kCFBooleanTrue: Ref;
        fn CFRelease(item: Ref);
    }
    unsafe {
        let dict = CGSessionCopyCurrentDictionary();
        if dict.is_null() {
            return true;
        }
        let key = CFStringCreateWithCString(
            std::ptr::null(),
            c"CGSSessionScreenIsLocked".as_ptr(),
            0x08000100,
        );
        let locked = !key.is_null() && CFDictionaryGetValue(dict, key) == kCFBooleanTrue;
        if !key.is_null() {
            CFRelease(key)
        }
        CFRelease(dict);
        locked
    }
}

#[cfg(desktop)]
pub fn monitor(app: AppHandle, state: SharedBridgeState) {
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_secs(2));
        crate::crypto::expire();
        let Some(id) = state.lock().ok().and_then(|s| s.session.id.clone()) else {
            continue;
        };
        let locked = screen_locked();
        if let Ok(mut vault) = state.lock() {
            if vault.session.id.as_deref() == Some(&id) && (locked || vault.session.expired()) {
                vault.lock_vault();
                crate::crypto::clear();
                drop(vault);
                let _ = app.emit("tray-lock-vault", ());
            }
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn stale_and_expired_sessions_cannot_resume() {
        let mut session = Session::default();
        session.begin("first".into());
        assert!(session.valid("first"));
        session.begin("next".into());
        assert!(!session.valid("first"));
        session.heartbeat = Some(SystemTime::now() - Duration::from_secs(30));
        assert!(!session.valid("next"));
    }
}
