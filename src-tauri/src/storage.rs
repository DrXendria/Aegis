//! Local single-writer storage. A durable undo log precedes each multi-file change.
use serde::{Deserialize, Serialize};
use std::{
    fs::{self, File, OpenOptions},
    io::{self, Write},
    path::{Path, PathBuf},
    sync::Mutex,
};

const INDEX: &str = "accounts.json";
const JOURNAL: &str = "transaction.json";

pub struct Store {
    root: PathBuf,
    _owner: File,
    gate: Mutex<()>,
}

fn private_file(path: &Path, create_new: bool) -> io::Result<File> {
    let mut opts = OpenOptions::new();
    opts.write(true)
        .create(true)
        .create_new(create_new)
        .truncate(!create_new);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        opts.mode(0o600);
    }
    opts.open(path)
}

fn sync_dir(root: &Path) -> io::Result<()> {
    #[cfg(unix)]
    File::open(root)?.sync_all()?;
    #[cfg(not(unix))]
    let _ = root;
    Ok(())
}

fn read(root: &Path, name: &str) -> io::Result<Option<String>> {
    match fs::read_to_string(root.join(name)) {
        Ok(s) => Ok(Some(s)),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e),
    }
}

fn remove(root: &Path, name: &str) -> io::Result<()> {
    match fs::remove_file(root.join(name)) {
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(()),
        result => result,
    }
}

fn atomic(root: &Path, name: &str, content: &str) -> io::Result<()> {
    let tmp = root.join(format!("{name}.tmp"));
    remove(root, &format!("{name}.tmp"))?;
    let mut f = private_file(&tmp, true)?;
    f.write_all(content.as_bytes())?;
    f.sync_all()?;
    drop(f);
    fs::rename(tmp, root.join(name))?;
    sync_dir(root)
}

fn replace_file(root: &Path, name: &str, content: &str, preserve: bool) -> io::Result<()> {
    if !preserve {
        if let Some(previous) = read(root, name)? {
            atomic(root, &format!("{name}.bak"), &previous)?;
        }
    }
    atomic(root, name, content)
}

fn valid_name(name: &str) -> bool {
    name == INDEX
        || name
            .strip_prefix("vault_")
            .and_then(|v| v.strip_suffix(".aegis"))
            .is_some_and(|id| {
                !id.is_empty()
                    && id.len() <= 128
                    && id
                        .bytes()
                        .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-'))
            })
}

fn invalid() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "Invalid local storage record")
}

#[derive(Serialize, Deserialize)]
struct Undo {
    vault: String,
    index: Option<String>,
    index_backup: Option<String>,
    data: Option<String>,
    data_backup: Option<String>,
}

impl Undo {
    fn begin(root: &Path, vault: &str) -> io::Result<()> {
        if !valid_name(vault) || vault == INDEX {
            return Err(invalid());
        }
        let record = Self {
            vault: vault.into(),
            index: read(root, INDEX)?,
            index_backup: read(root, "accounts.json.bak")?,
            data: read(root, vault)?,
            data_backup: read(root, &format!("{vault}.bak"))?,
        };
        atomic(root, JOURNAL, &serde_json::to_string(&record)?)
    }

    fn recover(root: &Path) -> io::Result<()> {
        let Some(raw) = read(root, JOURNAL)? else {
            return Ok(());
        };
        let old: Self = serde_json::from_str(&raw)?;
        if !valid_name(&old.vault) || old.vault == INDEX {
            return Err(invalid());
        }
        for (name, value) in [
            (INDEX, old.index),
            ("accounts.json.bak", old.index_backup),
            (old.vault.as_str(), old.data),
            (&format!("{}.bak", old.vault), old.data_backup),
        ] {
            if read(root, name)? == value {
                continue;
            }
            match value {
                Some(content) => atomic(root, name, &content)?,
                None => remove(root, name)?,
            }
        }
        sync_dir(root)?;
        remove(root, JOURNAL)?;
        sync_dir(root)
    }
}

impl Store {
    pub fn open(root: PathBuf) -> io::Result<Self> {
        fs::create_dir_all(&root)?;
        let owner = OpenOptions::new()
            .create(true)
            .truncate(false)
            .read(true)
            .write(true)
            .open(root.join("vault.lock"))?;
        owner.try_lock().map_err(io::Error::from)?;
        Undo::recover(&root)?;
        Ok(Self {
            root,
            _owner: owner,
            gate: Mutex::new(()),
        })
    }
    fn run<T>(&self, action: impl FnOnce(&Path) -> io::Result<T>) -> Result<T, String> {
        let _guard = self.gate.lock().map_err(|_| "Storage unavailable")?;
        Undo::recover(&self.root)
            .and_then(|_| action(&self.root))
            .map_err(|e| e.to_string())
    }
}

#[tauri::command]
pub fn read_local_file(
    store: tauri::State<Store>,
    filename: String,
) -> Result<Option<String>, String> {
    store.run(|root| {
        if !valid_name(filename.strip_suffix(".bak").unwrap_or(&filename)) {
            return Err(invalid());
        }
        read(root, &filename)
    })
}

#[tauri::command]
pub fn write_local_file(
    store: tauri::State<Store>,
    filename: String,
    content: String,
    preserve_backup: bool,
) -> Result<(), String> {
    store.run(|root| {
        if !valid_name(&filename) {
            return Err(invalid());
        }
        replace_file(root, &filename, &content, preserve_backup)
    })
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Change {
    filename: String,
    accounts: String,
    vault: Option<String>,
    preserve_index: bool,
    preserve_vault: bool,
}
impl Change {
    fn commit(&self, root: &Path) -> io::Result<()> {
        let name = &self.filename;
        Undo::begin(root, name)?;
        let apply = || -> io::Result<()> {
            replace_file(root, INDEX, &self.accounts, self.preserve_index)?;
            if let Some(data) = &self.vault {
                replace_file(root, name, data, self.preserve_vault)?;
            } else {
                // A fallback index must not resurrect the deleted account.
                atomic(root, "accounts.json.bak", &self.accounts)?;
                for suffix in [".tmp", ".bak.tmp", ".bak", ""] {
                    remove(root, &format!("{name}{suffix}"))?
                }
            }
            sync_dir(root)?;
            remove(root, JOURNAL)
        };
        if let Err(error) = apply() {
            Undo::recover(root)?;
            return Err(error);
        }
        sync_dir(root)
    }
}

#[tauri::command]
pub fn commit_account_change(store: tauri::State<Store>, change: Change) -> Result<(), String> {
    store.run(|root| change.commit(root))
}

pub fn create_backup(root: &Path, name: &str, content: &str) -> io::Result<()> {
    fs::create_dir_all(root)?;
    let target = root.join(name);
    let temp = root.join(format!("{name}.partial"));
    let mut f = private_file(&temp, true)?;
    let result = (|| {
        f.write_all(content.as_bytes())?;
        f.sync_all()?;
        drop(f);
        if fs::read(&temp)? != content.as_bytes() {
            return Err(invalid());
        }
        if target.try_exists()? {
            return Err(io::ErrorKind::AlreadyExists.into());
        }
        fs::rename(&temp, &target)?;
        sync_dir(root)
    })();
    if result.is_err() {
        let _ = fs::remove_file(temp);
    }
    result
}
#[cfg(test)]
mod tests {
    use super::*;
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
    fn dir(case: &str) -> PathBuf {
        std::env::temp_dir().join(format!("aegis-{case}-{}", std::process::id()))
    }
    #[test]
    fn recovery_is_repeatable_at_every_write_boundary() -> io::Result<()> {
        for step in 0..=4 {
            let d = dir(&format!("crash-{step}"));
            let vault = "vault_a.aegis";
            let owner = Store::open(d.clone())?;
            assert!(Store::open(d.clone()).is_err());
            for name in [INDEX, vault, "accounts.json.bak", "vault_a.aegis.bak"] {
                atomic(&d, name, name)?;
            }
            Undo::begin(&d, vault)?;
            for name in ["accounts.json.bak", INDEX, "vault_a.aegis.bak", vault]
                .iter()
                .take(step)
            {
                atomic(&d, name, "new")?;
            }
            drop(owner);
            let reopened = Store::open(d.clone())?;
            Undo::recover(&d)?;
            for name in [INDEX, vault, "accounts.json.bak", "vault_a.aegis.bak"] {
                assert_eq!(read(&d, name)?.as_deref(), Some(name));
            }
            assert!(!d.join(JOURNAL).exists());
            drop(reopened);
            fs::remove_dir_all(d)?;
        }
        Ok(())
    }

    #[test]
    fn commit_delete_and_backup_roundtrip() -> io::Result<()> {
        let d = dir("commit");
        let owner = Store::open(d.clone())?;
        let mut change = Change {
            filename: "vault_a.aegis".into(),
            accounts: "[1]".into(),
            vault: Some("data".into()),
            preserve_index: false,
            preserve_vault: false,
        };
        change.commit(&d)?;
        assert_eq!(read(&d, "vault_a.aegis")?.unwrap(), "data");
        create_backup(&d, "backup.json", "data")?;
        assert!(create_backup(&d, "backup.json", "other").is_err());
        assert_eq!(read(&d, "backup.json")?.unwrap(), "data");
        change.accounts = "[]".into();
        change.vault = None;
        change.commit(&d)?;
        assert_eq!(read(&d, "accounts.json.bak")?.unwrap(), "[]");
        assert!(read(&d, "vault_a.aegis")?.is_none());
        drop(owner);
        fs::remove_dir_all(d)
    }

    #[test]
    fn reject_malformed_journal_without_modification() -> io::Result<()> {
        let d = dir("malformed");
        fs::create_dir_all(&d)?;
        atomic(&d, JOURNAL, "{")?;
        assert!(Store::open(d.clone()).is_err());
        assert_eq!(read(&d, JOURNAL)?.unwrap(), "{");
        fs::remove_dir_all(d)
    }
}
