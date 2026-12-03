import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Shield,
  Lock,
  Mail,
  User,
  ChevronRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Copy,
  Check,
  Download,
  ArrowLeft,
} from 'lucide-react';

const tryHaptic = (action: () => Promise<any>) => action().catch(() => { });

const safeNotificationFeedback = async (type: string) => {
  try {
    const mod = await import('@tauri-apps/plugin-haptics');
    return mod.notificationFeedback(type as any);
  } catch { /* plugin not available */ }
};

const safeBiometricCheckStatus = async () => {
  try {
    const mod = await import('@tauri-apps/plugin-biometric');
    return mod.checkStatus();
  } catch { return { isAvailable: false }; }
};

const safeBiometricAuthenticate = async (reason: string) => {
  const mod = await import('@tauri-apps/plugin-biometric');
  return mod.authenticate(reason);
};

import { deriveKeyFromMasterPassword } from '../crypto';
import {
  getActiveAccount,
  readVaultFile,
  recoverMasterPasswordWithRecoveryKey,
  registerLocalAccount,
  resetLocalAccountPasswordWithRecoveryKey,
  signInLocalAccount,
  signOutLocalAccount,
  verifyOrInitMasterKey,
  type LocalAccount,
} from '../localStore';

interface LoginProps {
  onUnlock: (key: CryptoKey, account: LocalAccount) => void;
}

const Login: React.FC<LoginProps> = ({ onUnlock }) => {
  const { t, i18n } = useTranslation();
  const isTr = i18n.language?.toLowerCase().startsWith('tr');

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [activeAccount, setActiveAccount] = useState<LocalAccount | null>(null);
  const [userName, setUserName] = useState('');
  const [hasVaultRecovery, setHasVaultRecovery] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [savedMasterPassword, setSavedMasterPassword] = useState('');

  // Recovery Key onboarding modal state (shown once on first vault creation)
  const [pendingRecovery, setPendingRecovery] = useState<{
    key: CryptoKey;
    account: LocalAccount;
    recoveryKey: string;
  } | null>(null);
  const [recoveryConfirmed, setRecoveryConfirmed] = useState(false);
  const [recoveryCopied, setRecoveryCopied] = useState(false);

  // Forgot password recovery modes (100% offline via Recovery Key)
  const [recoveringAccount, setRecoveringAccount] = useState(false);
  const [recoveringMaster, setRecoveringMaster] = useState(false);
  const [recoveryKeyInput, setRecoveryKeyInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      const account = await getActiveAccount();
      if (account) {
        setActiveAccount(account);
        setEmail(account.email);
      }
    };
    loadSession();

    const checkBio = async () => {
      try {
        const status = await safeBiometricCheckStatus();
        if (status.isAvailable) {
          setBiometricAvailable(true);
          const saved = localStorage.getItem('aegis_master');
          if (saved) setSavedMasterPassword(saved);
        } else {
          localStorage.removeItem('aegis_master');
        }
      } catch (e) {
        console.warn("Biometrics not available or not supported on this platform.", e);
      }
    };
    checkBio();
  }, []);

  useEffect(() => {
    const fetchName = async () => {
      if (activeAccount) {
        try {
          const vault = await readVaultFile(activeAccount.id);
          if (vault) {
            setHasVaultRecovery(Boolean(vault.recovery));
            if (vault.userName) setUserName(vault.userName);
            if (vault.language && vault.language !== i18n.language) {
              i18n.changeLanguage(vault.language);
              localStorage.setItem('i18nextLng', vault.language);
            }
          } else {
            setHasVaultRecovery(false);
            if (activeAccount.userName) {
              setUserName(activeAccount.userName);
            }
          }
        } catch (e) {
          console.error(e);
        }
      }
    };
    fetchName();
  }, [activeAccount]);

  const [masterPassword, setMasterPassword] = useState('');
  const [showMasterPassword, setShowMasterPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAccountAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !authPassword) {
      setError(t("login_err_empty"));
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const account = isRegistering
        ? await registerLocalAccount(email, authPassword)
        : await signInLocalAccount(email, authPassword);
      setActiveAccount(account);
      setAuthPassword('');
    } catch (err: any) {
      if (err?.message === 'INVALID_CREDENTIAL') {
        setError(t("login_err_invalid"));
      } else {
        setError(err?.message || t("login_err_fail"));
      }
      tryHaptic(() => safeNotificationFeedback('error'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !recoveryKeyInput || !newPasswordInput) {
      setError(isTr ? 'Tüm alanları doldurun.' : 'Please fill in all fields.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const account = await resetLocalAccountPasswordWithRecoveryKey(
        email,
        recoveryKeyInput,
        newPasswordInput
      );
      setActiveAccount(account);
      setRecoveringAccount(false);
      setRecoveryKeyInput('');
      setNewPasswordInput('');
    } catch (err: any) {
      if (err?.message === 'INVALID_RECOVERY_KEY') {
        setError(isTr ? 'Kurtarma anahtarı geçersiz.' : 'Invalid Recovery Key.');
      } else if (err?.message === 'NO_RECOVERY_KEY') {
        setError(
          isTr
            ? 'Bu hesap için kayıtlı bir kurtarma anahtarı bulunamadı.'
            : 'No Recovery Key is configured for this account.'
        );
      } else {
        setError(err?.message || (isTr ? 'Kurtarma başarısız.' : 'Recovery failed.'));
      }
      tryHaptic(() => safeNotificationFeedback('error'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleMasterRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccount) return;
    if (!recoveryKeyInput || !newPasswordInput) {
      setError(isTr ? 'Kurtarma anahtarı ve yeni Kasa Şifresini girin.' : 'Enter your Recovery Key and a new Vault Password.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { newKey } = await recoverMasterPasswordWithRecoveryKey(
        activeAccount.id,
        recoveryKeyInput,
        newPasswordInput
      );
      if (biometricAvailable) {
        localStorage.setItem('aegis_master', newPasswordInput);
      }
      setRecoveringMaster(false);
      setRecoveryKeyInput('');
      setNewPasswordInput('');
      onUnlock(newKey, activeAccount);
    } catch (err: any) {
      if (err?.message === 'INVALID_RECOVERY_KEY') {
        setError(isTr ? 'Kurtarma anahtarı geçersiz.' : 'Invalid Recovery Key.');
      } else if (err?.message === 'NO_RECOVERY_KEY') {
        setError(
          isTr
            ? 'Bu kasa için kurtarma anahtarı tanımlanmamış.'
            : 'No Recovery Key is configured for this vault.'
        );
      } else {
        setError(err?.message || (isTr ? 'Kasa kurtarılamadı.' : 'Could not recover vault.'));
      }
      tryHaptic(() => safeNotificationFeedback('error'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchAccount = () => {
    signOutLocalAccount();
    setActiveAccount(null);
    setMasterPassword('');
    setUserName('');
    setRecoveringMaster(false);
    setRecoveryKeyInput('');
    setNewPasswordInput('');
    setError('');
  };

  const performUnlock = async (pass: string) => {
    if (!activeAccount) return;
    setIsLoading(true);
    setError('');
    try {
      const encoder = new TextEncoder();
      const salt = new Uint8Array(16);
      const uidBytes = encoder.encode(activeAccount.id);
      for (let i = 0; i < Math.min(16, uidBytes.length); i++) {
        salt[i] = uidBytes[i];
      }
      const key = await deriveKeyFromMasterPassword(pass, salt);
      const result = await verifyOrInitMasterKey(activeAccount, key, pass);
      if (!result.valid) {
        setError(t("login_err_master_invalid") || "Ana şifre yanlış!");
        setIsLoading(false);
        tryHaptic(() => safeNotificationFeedback('error'));
        return;
      }
      if (biometricAvailable) {
        localStorage.setItem('aegis_master', pass);
      }
      if (result.recoveryKey) {
        setPendingRecovery({
          key,
          account: activeAccount,
          recoveryKey: result.recoveryKey,
        });
        setRecoveryConfirmed(false);
        setRecoveryCopied(false);
        setIsLoading(false);
        return;
      }
      onUnlock(key, activeAccount);
      setIsLoading(false);
    } catch (err) {
      setError(t("login_err_master_invalid"));
      setIsLoading(false);
      tryHaptic(() => safeNotificationFeedback('error'));
    }
  };

  const handleMasterUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!masterPassword) {
      setError(t("login_err_master"));
      return;
    }
    performUnlock(masterPassword);
  };

  const handleBiometricUnlock = async () => {
    if (!savedMasterPassword) return;
    try {
      await safeBiometricAuthenticate(t("biometric_prompt") || 'Aegis kilidini açmak için parmak izinizi okutun');
      setMasterPassword(savedMasterPassword);
      performUnlock(savedMasterPassword);
    } catch (e) {
      setError(t("biometric_failed") || 'Biyometrik doğrulama başarısız oldu veya iptal edildi.');
      tryHaptic(() => safeNotificationFeedback('error'));
    }
  };

  const handleCopyRecoveryKey = async () => {
    if (!pendingRecovery) return;
    try {
      await navigator.clipboard.writeText(pendingRecovery.recoveryKey);
      setRecoveryCopied(true);
      setTimeout(() => setRecoveryCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleDownloadEmergencyKit = () => {
    if (!pendingRecovery) return;
    const content = [
      '============================================================',
      '               AEGIS VAULT — EMERGENCY KIT                  ',
      '============================================================',
      '',
      `Account:      ${pendingRecovery.account.email}`,
      `Created:      ${new Date().toISOString().split('T')[0]}`,
      '',
      'RECOVERY KEY (KEEP OFFLINE & PRIVATE):',
      `  ${pendingRecovery.recoveryKey}`,
      '',
      'IMPORTANT:',
      '- Aegis Vault is 100% local and zero-knowledge. We never store',
      '  your passwords or this Recovery Key on any server.',
      '- If you forget your Profile Password or Vault Password, use',
      '  this Recovery Key on the Aegis sign-in or unlock screen to',
      '  reset your password without losing your encrypted vault.',
      '- Store this file on an encrypted USB drive or print it and',
      '  keep it in a safe physical location.',
      '============================================================',
      '',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegis-emergency-kit-${pendingRecovery.account.email.split('@')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCompleteRecoverySetup = () => {
    if (!pendingRecovery || !recoveryConfirmed) return;
    const { key, account } = pendingRecovery;
    setPendingRecovery(null);
    onUnlock(key, account);
  };

  if (pendingRecovery) {
    return (
      <div className="flex-center w-full" style={{ minHeight: '100vh', padding: '24px' }}>
        <div className="auth-glass-panel animate-slide-up" style={{ width: '100%', maxWidth: '460px' }}>
          <div className="flex-col flex-center mb-6">
            <div style={{
              background: 'rgba(52, 211, 153, 0.12)',
              padding: '14px',
              borderRadius: '18px',
              marginBottom: '16px',
              border: '1px solid rgba(52, 211, 153, 0.3)',
            }}>
              <KeyRound size={34} style={{ color: '#34d399' }} strokeWidth={1.7} />
            </div>
            <h2 className="elite-gradient-text" style={{ fontSize: '23px', fontWeight: 600, textAlign: 'center', marginBottom: '8px' }}>
              {isTr ? 'Kurtarma Anahtarını Kaydet' : 'Save Your Recovery Key'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', textAlign: 'center', lineHeight: '1.55' }}>
              {isTr
                ? 'Profil veya Kasa şifreni unutursan kasanı yalnızca bu anahtarla kurtarabilirsin. %100 yerel üretildi, hiçbir sunucuya gönderilmez ve bir daha gösterilmez.'
                : 'If you ever forget your Profile or Vault Password, this key is the only way to recover your vault. Generated 100% offline—never sent anywhere and shown only once.'}
            </p>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.32)',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '14px',
            fontWeight: 600,
            letterSpacing: '0.8px',
            color: '#34d399',
            wordBreak: 'break-all',
            userSelect: 'all',
            marginBottom: '14px',
          }}>
            {pendingRecovery.recoveryKey}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
            <button
              type="button"
              onClick={handleCopyRecoveryKey}
              className="neon-btn w-full flex-center gap-2"
              style={{ padding: '11px', fontSize: '13px', borderRadius: '11px' }}
            >
              {recoveryCopied ? <Check size={15} /> : <Copy size={15} />}
              <span>
                {recoveryCopied
                  ? (isTr ? 'Kopyalandı' : 'Copied')
                  : (isTr ? 'Kopyala' : 'Copy Key')}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadEmergencyKit}
              className="neon-btn w-full flex-center gap-2"
              style={{ padding: '11px', fontSize: '13px', borderRadius: '11px' }}
            >
              <Download size={15} />
              <span>{isTr ? 'Acil Durum Kartı (.txt)' : 'Emergency Kit (.txt)'}</span>
            </button>
          </div>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            marginBottom: '16px',
            padding: '10px 12px',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}>
            <input
              type="checkbox"
              checked={recoveryConfirmed}
              onChange={(e) => setRecoveryConfirmed(e.target.checked)}
              style={{ accentColor: '#34d399', width: '16px', height: '16px', cursor: 'pointer' }}
            />
            <span>
              {isTr
                ? 'Kurtarma anahtarımı güvenli bir yere kaydettim.'
                : 'I have saved my Recovery Key in a safe place.'}
            </span>
          </label>

          <button
            type="button"
            disabled={!recoveryConfirmed}
            onClick={handleCompleteRecoverySetup}
            className="neon-btn primary w-full"
            style={{
              padding: '15px',
              fontSize: '15px',
              borderRadius: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              opacity: recoveryConfirmed ? 1 : 0.45,
              cursor: recoveryConfirmed ? 'pointer' : 'not-allowed',
            }}
          >
            <span>{isTr ? 'Kasaya Devam Et' : 'Continue to Vault'}</span>
            <ChevronRight size={18} opacity={0.8} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-center w-full" style={{ minHeight: '100vh', padding: '24px' }}>
      <div className="auth-glass-panel animate-slide-up" style={{ width: '100%', maxWidth: '420px' }}>
        <div className="flex-col flex-center mb-8">
          <div style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
            padding: '16px',
            borderRadius: '20px',
            marginBottom: '20px',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 8px 16px rgba(0,0,0,0.2)',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <Shield size={42} style={{ color: 'var(--text-primary)' }} strokeWidth={1.5} />
          </div>
          <h2 className="elite-gradient-text" style={{ fontSize: '28px', fontWeight: 600, textAlign: 'center', letterSpacing: '-0.8px', marginBottom: '8px' }}>
            {activeAccount ? `${t('login_welcome')}, ${userName || activeAccount.email.split('@')[0] || t('login_user')}!` : 'Aegis'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', letterSpacing: '0.2px', textAlign: 'center', lineHeight: '1.5' }}>
            {activeAccount
              ? t("login_desc_vault")
              : t("login_desc_cloud")}
          </p>
        </div>

        {!activeAccount ? (
          recoveringAccount ? (
            <form onSubmit={handleAccountRecovery} className="flex-col gap-4 animate-slide-up">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '6px' }}>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                  <input
                    type="email"
                    className="neon-input"
                    style={{ padding: '15px 16px 15px 44px', borderRadius: '14px' }}
                    placeholder={t("login_email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                  <input
                    type="text"
                    className="neon-input"
                    style={{ padding: '15px 16px 15px 44px', borderRadius: '14px', fontFamily: 'monospace', fontSize: '13px' }}
                    placeholder={isTr ? 'Kurtarma Anahtarı (AEGIS-...)' : 'Recovery Key (AEGIS-...)'}
                    value={recoveryKeyInput}
                    onChange={(e) => setRecoveryKeyInput(e.target.value)}
                  />
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    className="neon-input"
                    style={{ padding: '15px 44px 15px 44px', borderRadius: '14px' }}
                    placeholder={isTr ? 'Yeni Profil Şifresi (en az 6 karakter)' : 'New Profile Password (min 6 chars)'}
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {error && (
                <div style={{ background: 'rgba(229, 72, 77, 0.1)', border: '1px solid rgba(229, 72, 77, 0.2)', padding: '12px', borderRadius: '10px' }}>
                  <p style={{ color: 'var(--accent-danger)', fontSize: '13px', textAlign: 'center', fontWeight: 500 }}>{error}</p>
                </div>
              )}
              <button
                type="submit"
                className="neon-btn primary w-full mt-2"
                disabled={isLoading}
                style={{ padding: '15px', fontSize: '14.5px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{isLoading ? '...' : (isTr ? 'Profil Şifresini Sıfırla' : 'Reset Profile Password')}</span>
                <ChevronRight size={18} opacity={0.7} />
              </button>
              <button
                type="button"
                onClick={() => { setRecoveringAccount(false); setError(''); setRecoveryKeyInput(''); setNewPasswordInput(''); }}
                className="w-full flex-center gap-2"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer', padding: '8px' }}
              >
                <ArrowLeft size={14} />
                <span>{isTr ? 'Giriş ekranına dön' : 'Back to sign in'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleAccountAuth} className="flex-col gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "6px" }}>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                  <input
                    type="email"
                    className="neon-input"
                    style={{ padding: '15px 16px 15px 44px', borderRadius: '14px' }}
                    placeholder={t("login_email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {isRegistering && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    background: 'rgba(52, 211, 153, 0.08)',
                    border: '1px solid rgba(52, 211, 153, 0.22)',
                    fontSize: '12px',
                    lineHeight: '1.45',
                    color: 'var(--text-secondary)',
                  }}>
                    <CheckCircle2 size={15} style={{ color: '#34d399', flexShrink: 0 }} />
                    <span>
                      {isTr
                        ? '%100 yerel — bu e-posta hiçbir sunucuya gönderilmez, doğrulama kodu gerekmez. Kasa kurulumunda çevrimdışı Kurtarma Anahtarı verilir.'
                        : '100% local — never sent to any server, no email verification needed. An offline Recovery Key is generated when you create your vault.'}
                    </span>
                  </div>
                )}
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                  <input
                    type={showAuthPassword ? "text" : "password"}
                    className="neon-input"
                    style={{ padding: '15px 44px 15px 44px', borderRadius: '14px' }}
                    placeholder={t("login_cloud_pass")}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword(!showAuthPassword)}
                    style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                  >
                    {showAuthPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {error && (
                <div style={{ background: 'rgba(229, 72, 77, 0.1)', border: '1px solid rgba(229, 72, 77, 0.2)', padding: '12px', borderRadius: '10px', marginTop: '4px' }}>
                  <p style={{ color: 'var(--accent-danger)', fontSize: '13px', textAlign: 'center', fontWeight: 500 }}>{error}</p>
                </div>
              )}
              <button
                type="submit"
                className="neon-btn primary w-full mt-2"
                disabled={isLoading}
                style={{ padding: '16px', fontSize: '15px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{isLoading ? '...' : (isRegistering ? t("login_register") : t("login_signin"))}</span>
                <ChevronRight size={18} opacity={0.7} />
              </button>
              <button
                type="button"
                onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                className="w-full mt-2"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '14px', cursor: 'pointer', transition: 'color 0.2s', padding: '6px' }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
              >
                {isRegistering ? t("login_has_account") : t("login_no_account")}
              </button>
              {!isRegistering && (
                <button
                  type="button"
                  onClick={() => { setRecoveringAccount(true); setError(''); }}
                  className="w-full"
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '12.5px', cursor: 'pointer', padding: '4px', opacity: 0.85 }}
                >
                  {isTr ? 'Profil şifreni mi unuttun? Kurtarma Anahtarı kullan' : 'Forgot Profile Password? Use Recovery Key'}
                </button>
              )}
            </form>
          )
        ) : recoveringMaster ? (
          <form onSubmit={handleMasterRecovery} className="flex-col gap-4 animate-slide-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '8px 16px', borderRadius: '20px', width: 'fit-content', margin: '0 auto 12px auto', border: '1px solid rgba(255,255,255,0.05)' }}>
              <KeyRound size={14} style={{ color: '#34d399' }} />
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{email}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ position: 'relative' }}>
                <KeyRound size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  className="neon-input"
                  style={{ padding: '15px 16px 15px 44px', borderRadius: '14px', fontFamily: 'monospace', fontSize: '13px' }}
                  placeholder={isTr ? 'Kurtarma Anahtarı (AEGIS-...)' : 'Recovery Key (AEGIS-...)'}
                  value={recoveryKeyInput}
                  onChange={(e) => setRecoveryKeyInput(e.target.value)}
                  autoFocus
                />
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  className="neon-input"
                  style={{ padding: '15px 44px 15px 44px', borderRadius: '14px' }}
                  placeholder={isTr ? 'Yeni Kasa Şifresi (en az 6 karakter)' : 'New Vault Password (min 6 chars)'}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && <p style={{ color: 'var(--accent-danger)', fontSize: '13px', marginTop: '4px', textAlign: 'center', fontWeight: 500 }}>{error}</p>}
            <button
              type="submit"
              className="neon-btn primary w-full mt-2"
              disabled={isLoading}
              style={{ padding: '15px', fontSize: '14.5px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>{isLoading ? '...' : (isTr ? 'Kasayı Kurtar ve Aç' : 'Recover & Unlock Vault')}</span>
              <KeyRound size={18} opacity={0.8} />
            </button>
            <button
              type="button"
              onClick={() => { setRecoveringMaster(false); setError(''); setRecoveryKeyInput(''); setNewPasswordInput(''); }}
              className="w-full flex-center gap-2"
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer', padding: '8px' }}
            >
              <ArrowLeft size={14} />
              <span>{isTr ? 'Kasa Şifresi ekranına dön' : 'Back to Vault Password'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleMasterUnlock} className="flex-col gap-4 animate-slide-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px', background: 'rgba(255,255,255,0.03)', padding: '8px 16px', borderRadius: '20px', width: 'fit-content', margin: '0 auto 24px auto', border: '1px solid rgba(255,255,255,0.05)' }}>
              <CheckCircle2 size={14} style={{ color: '#4CC38A' }} />
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{email}</span>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-secondary)' }} />
              <input
                type={showMasterPassword ? "text" : "password"}
                className="neon-input"
                style={{ padding: '15px 44px 15px 44px', borderRadius: '14px', border: error ? '1px solid var(--accent-danger)' : undefined }}
                placeholder={t("login_master_pass")}
                value={masterPassword}
                onChange={(e) => setMasterPassword(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowMasterPassword(!showMasterPassword)}
                style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                {showMasterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && <p style={{ color: 'var(--accent-danger)', fontSize: '13px', marginTop: '4px', textAlign: 'center', fontWeight: 500 }}>{error}</p>}
            <button
              type="submit"
              className="neon-btn primary w-full mt-2"
              disabled={isLoading}
              style={{ padding: '16px', fontSize: '15px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>{isLoading ? t("login_opening") : t("login_unlock")}</span>
              <Lock size={18} opacity={0.7} />
            </button>
            {biometricAvailable && savedMasterPassword && (
              <button
                type="button"
                onClick={handleBiometricUnlock}
                className="neon-btn w-full flex-center gap-2"
                disabled={isLoading}
                style={{ padding: '16px', fontSize: '15px', borderRadius: '14px', marginTop: '4px', background: 'var(--bg-primary)' }}
              >
                <Fingerprint size={18} style={{ color: 'var(--text-primary)' }} />
                <span>{t("login_biometric") || "Parmak İzi ile Hızlı Giriş"}</span>
              </button>
            )}
            {hasVaultRecovery && (
              <button
                type="button"
                onClick={() => { setRecoveringMaster(true); setError(''); }}
                className="w-full"
                style={{ background: 'transparent', border: 'none', color: '#34d399', fontSize: '13px', cursor: 'pointer', padding: '6px' }}
              >
                {isTr ? 'Kasa şifreni mi unuttun? Kurtarma Anahtarı ile aç' : 'Forgot Vault Password? Recover with Recovery Key'}
              </button>
            )}
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="w-full mt-1"
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer', padding: '6px' }}
            >
              {t("switch_account") || "Sign in with a different account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
