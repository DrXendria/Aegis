//! Desktop v2 vault compatibility. Only opaque random handles cross IPC for vault keys.
use aes_gcm::{aead::Aead, Aes256Gcm, KeyInit, Nonce};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use hmac::{Hmac, Mac};
use serde::Deserialize;
use serde_json::{json, Value};
use sha2::{Sha256, Sha512};
use std::{
    collections::HashMap,
    sync::{LazyLock, Mutex},
    time::{Duration, Instant},
};
use subtle::ConstantTimeEq;
use zeroize::Zeroizing;

type Key = Zeroizing<[u8; 32]>;
type Result<T> = std::result::Result<T, &'static str>;
const INVALID: &str = "Invalid password or corrupted data";
const LOCKED: &str = "Vault key unavailable";

struct Entry {
    key: Key,
    wrapping: bool,
    created: Instant,
}
#[derive(Default)]
struct Keys {
    epoch: u64,
    active: Option<String>,
    items: HashMap<String, Entry>,
}
static KEYS: LazyLock<Mutex<Keys>> = LazyLock::new(Default::default);

impl Keys {
    fn expire(&mut self) {
        self.items.retain(|id, e| {
            self.active.as_ref() == Some(id) || e.created.elapsed() < Duration::from_secs(300)
        });
    }
    fn insert(&mut self, epoch: u64, key: Key, wrapping: bool) -> Result<Value> {
        self.expire();
        if self.epoch != epoch {
            return Err(LOCKED);
        }
        if self.items.len() >= 16 {
            if let Some(id) = self
                .items
                .iter()
                .filter(|(id, _)| Some(*id) != self.active.as_ref())
                .min_by_key(|(_, e)| e.created)
                .map(|(id, _)| id.clone())
            {
                self.items.remove(&id);
            }
        }
        let id = B64.encode(random::<24>()?);
        self.items.insert(
            id.clone(),
            Entry {
                key,
                wrapping,
                created: Instant::now(),
            },
        );
        Ok(json!(id))
    }
    fn clear(&mut self) {
        self.epoch = self.epoch.wrapping_add(1);
        self.items.clear();
        self.active = None;
    }
}
fn keys() -> Result<std::sync::MutexGuard<'static, Keys>> {
    KEYS.lock().map_err(|_| LOCKED)
}
pub fn clear() {
    if let Ok(mut k) = keys() {
        k.clear();
    }
}
pub fn expire() {
    if let Ok(mut k) = keys() {
        k.expire();
    }
}
fn random<const N: usize>() -> Result<[u8; N]> {
    let mut b = [0; N];
    getrandom::fill(&mut b).map_err(|_| "OS random source unavailable")?;
    Ok(b)
}
fn decode(s: &str) -> Result<Vec<u8>> {
    B64.decode(s).map_err(|_| INVALID)
}
fn derive(pass: &str, salt: &[u8]) -> Key {
    let mut k = Zeroizing::new([0; 32]);
    pbkdf2::pbkdf2_hmac::<Sha256>(pass.as_bytes(), salt, 600_000, &mut *k);
    k
}
fn seal(key: &Key, data: &[u8]) -> Result<Value> {
    let iv = random::<12>()?;
    let cipher = Aes256Gcm::new_from_slice(&**key).map_err(|_| INVALID)?;
    let ct = cipher
        .encrypt(Nonce::from_slice(&iv), data)
        .map_err(|_| INVALID)?;
    Ok(json!({"iv":B64.encode(iv),"ciphertext":B64.encode(ct)}))
}
fn open(key: &Key, iv: &str, ct: &str) -> Result<Vec<u8>> {
    let nonce = decode(iv)?;
    if nonce.len() != 12 {
        return Err(INVALID);
    }
    let cipher = Aes256Gcm::new_from_slice(&**key).map_err(|_| INVALID)?;
    cipher
        .decrypt(Nonce::from_slice(&nonce), decode(ct)?.as_slice())
        .map_err(|_| INVALID)
}
fn otp(algorithm: &str, secret: &[u8], counter: u64, digits: u32) -> Result<String> {
    if !matches!(digits, 6 | 8) || secret.is_empty() {
        return Err(INVALID);
    }
    macro_rules! digest {
        ($hash:ty) => {{
            let mut mac = <Hmac<$hash> as Mac>::new_from_slice(secret).map_err(|_| INVALID)?;
            mac.update(&counter.to_be_bytes());
            mac.finalize().into_bytes().to_vec()
        }};
    }
    let bytes = match algorithm {
        "SHA-1" => digest!(sha1::Sha1),
        "SHA-256" => digest!(Sha256),
        "SHA-512" => digest!(Sha512),
        _ => return Err(INVALID),
    };
    let i = (bytes[bytes.len() - 1] & 15) as usize;
    let val = u32::from_be_bytes(bytes[i..i + 4].try_into().map_err(|_| INVALID)?) & 0x7fffffff;
    Ok(format!(
        "{:0width$}",
        val % 10u32.pow(digits),
        width = digits as usize
    ))
}
#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "camelCase")]
pub enum Request {
    Derive {
        password: String,
        salt: String,
        wrapping: bool,
    },
    Hash {
        password: String,
        salt: Option<String>,
    },
    Verify {
        password: String,
        salt: String,
        expected: String,
    },
    Recovery,
    Wrap {
        id: String,
        password: String,
        salt: Option<String>,
    },
    Unwrap {
        password: String,
        salt: String,
        iv: String,
        ciphertext: String,
    },
    Encrypt {
        id: String,
        plaintext: String,
    },
    Decrypt {
        id: String,
        iv: String,
        ciphertext: String,
    },
    Totp {
        algorithm: String,
        secret: Vec<u8>,
        counter: u64,
        digits: u32,
    },
    Activate {
        id: String,
    },
    Clear,
}
fn salt_bytes(salt: Option<String>) -> Result<Vec<u8>> {
    match salt {
        Some(s) => decode(&s),
        None => Ok(random::<16>()?.to_vec()),
    }
}
fn execute(req: Request, epoch: u64) -> Result<Value> {
    use Request::*;
    let state = || {
        let k = keys()?;
        if k.epoch != epoch {
            return Err(LOCKED);
        }
        Ok(k)
    };
    match req {
        Derive {
            password,
            salt,
            wrapping,
        } => {
            let key = derive(&Zeroizing::new(password), &decode(&salt)?);
            state()?.insert(epoch, key, wrapping)
        }
        Hash { password, salt } => {
            let salt = salt_bytes(salt)?;
            let hash = derive(&Zeroizing::new(password), &salt);
            Ok(json!({"hash":B64.encode(&*hash),"salt":B64.encode(salt)}))
        }
        Verify {
            password,
            salt,
            expected,
        } => {
            let hash = derive(&Zeroizing::new(password), &decode(&salt)?);
            Ok(json!(bool::from(
                hash.as_slice().ct_eq(&decode(&expected)?)
            )))
        }
        Recovery => {
            let mut output = String::from("AEGIS");
            let alphabet = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
            for group in random::<24>()?.chunks(4) {
                output.push('-');
                for b in group {
                    output.push(alphabet[(b & 31) as usize] as char);
                }
            }
            Ok(Value::String(output))
        }
        Wrap { id, password, salt } => {
            let salt = salt_bytes(salt)?;
            let pass = Zeroizing::new(password);
            let vault_key = {
                let mut k = state()?;
                if !k.items.get(&id).is_some_and(|e| e.wrapping) {
                    return Err(LOCKED);
                }
                k.items.remove(&id).ok_or(LOCKED)?.key
            };
            let raw = Zeroizing::new(B64.encode(&*vault_key));
            let mut value = seal(&derive(&pass, &salt), raw.as_bytes())?;
            value["salt"] = json!(B64.encode(salt));
            state().map(|_| value)
        }
        Unwrap {
            password,
            salt,
            iv,
            ciphertext,
        } => {
            let key = derive(&Zeroizing::new(password), &decode(&salt)?);
            let raw = Zeroizing::new(open(&key, &iv, &ciphertext)?);
            let bytes = Zeroizing::new(B64.decode(&*raw).map_err(|_| INVALID)?);
            let vault_key = Zeroizing::new(bytes.as_slice().try_into().map_err(|_| INVALID)?);
            state()?.insert(epoch, vault_key, false)
        }
        Encrypt { id, plaintext } => {
            let text = Zeroizing::new(plaintext);
            let k = state()?;
            seal(&k.items.get(&id).ok_or(LOCKED)?.key, text.as_bytes())
        }
        Decrypt { id, iv, ciphertext } => {
            let k = state()?;
            let bytes = open(&k.items.get(&id).ok_or(LOCKED)?.key, &iv, &ciphertext)?;
            Ok(Value::String(
                String::from_utf8(bytes).map_err(|_| INVALID)?,
            ))
        }
        Totp {
            algorithm,
            secret,
            counter,
            digits,
        } => Ok(Value::String(otp(
            &algorithm,
            &Zeroizing::new(secret),
            counter,
            digits,
        )?)),
        Activate { id } => {
            let mut k = state()?;
            if !k.items.get(&id).is_some_and(|e| !e.wrapping) {
                return Err(LOCKED);
            }
            k.items.retain(|name, _| name == &id);
            k.active = Some(id);
            Ok(Value::Null)
        }
        Clear => {
            clear();
            Ok(Value::Null)
        }
    }
}
#[tauri::command]
pub async fn vault_crypto(request: Request) -> Result<Value> {
    let epoch = keys()?.epoch;
    if matches!(
        request,
        Request::Derive { .. }
            | Request::Hash { .. }
            | Request::Verify { .. }
            | Request::Wrap { .. }
            | Request::Unwrap { .. }
    ) {
        tauri::async_runtime::spawn_blocking(move || execute(request, epoch))
            .await
            .map_err(|_| INVALID)?
    } else {
        execute(request, epoch)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn webcrypto_v2_and_ipc_lifecycle() {
        let fixture: Value =
            serde_json::from_str(include_str!("../../tests/webcrypto-v2.json")).unwrap();
        let call = |v: Value| execute(serde_json::from_value(v).unwrap(), 0);
        let salt = &fixture["hash"]["salt"];
        let key = call(json!({"op":"derive","password":"test-şifre","salt":salt,"wrapping":false}))
            .unwrap();
        assert_ne!(key, fixture["hash"]["hash"]);
        let decrypt = |id: &Value, v: &Value| {
            call(json!({"op":"decrypt","id":id,"iv":v["iv"],"ciphertext":v["ciphertext"]}))
        };
        assert_eq!(decrypt(&key, &fixture["data"]).unwrap(), "deneme 🔑");
        assert!(call(json!({"op":"wrap","id":key,"password":"test"})).is_err());
        let mut old = fixture["wrapped"].clone();
        old["op"] = json!("unwrap");
        old["password"] = json!("TESTKEY");
        let recovered = call(old).unwrap();
        let new = call(json!({"op":"encrypt","id":recovered,"plaintext":"new"})).unwrap();
        assert_eq!(decrypt(&key, &new).unwrap(), "new");
        let mut bad = new.clone();
        bad["iv"] = json!("AQ==");
        assert!(decrypt(&key, &bad).is_err());
        bad["iv"] = new["iv"].clone();
        bad["ciphertext"] = fixture["data"]["ciphertext"].clone();
        assert!(decrypt(&key, &bad).is_err());
        call(json!({"op":"activate","id":key})).unwrap();
        assert!(decrypt(&recovered, &new).is_err());
        assert_eq!(decrypt(&key, &new).unwrap(), "new");
        call(json!({"op":"clear"})).unwrap();
        assert!(decrypt(&key, &new).is_err());
        assert!(keys()
            .unwrap()
            .insert(0, Zeroizing::new([0; 32]), false)
            .is_err());
    }

    #[test]
    fn rfc6238_all_digests() {
        let secret = b"1234567890123456789012345678901234567890123456789012345678901234";
        for (algorithm, len, code) in [
            ("SHA-1", 20, "94287082"),
            ("SHA-256", 32, "46119246"),
            ("SHA-512", 64, "90693936"),
        ] {
            assert_eq!(otp(algorithm, &secret[..len], 1, 8).unwrap(), code);
        }
        assert!(otp("unknown", secret, 1, 6).is_err());
    }
}
