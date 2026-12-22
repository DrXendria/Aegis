import ClosePrompt from './components/ClosePrompt';
import { nativeCrypto, type VaultKey } from './nativeCrypto';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Login from './components/Login';
import Vault from './components/Vault';
import type { LocalAccount } from './localStore';

function App() {
  const pendingWrites = useRef(Promise.resolve());
  const { t } = useTranslation();
  const [cryptoKey, setCryptoKey] = useState<VaultKey | null>(null);
  const [account, setAccount] = useState<LocalAccount | null>(null);

  const handleLock = useCallback(() => {
    if (typeof cryptoKey === 'string') void nativeCrypto('clear').catch(() => {});
    setCryptoKey(null);
    setAccount(null);
  }, [cryptoKey]);

  const handleUnlock = (key: VaultKey, unlockedAccount: LocalAccount) => {
    if (typeof key === 'string') {
      void nativeCrypto('activate', { id: key }).catch(() => handleLock());
    }
    setCryptoKey(key);
    setAccount(unlockedAccount);
  };

  return (
    <>
      {!cryptoKey || !account ? (
        <Login onUnlock={handleUnlock} />
      ) : (
        <Vault
          trackWrites={writes => { pendingWrites.current = writes; }}
          cryptoKey={cryptoKey}
          userId={account.id}
          userEmail={account.email}
          onLock={handleLock}
          onAccountUpdate={(updated) => setAccount(updated)}
          onMasterKeyChange={(newKey) => handleUnlock(newKey, account)}
        />
      )}
      <ClosePrompt writes={pendingWrites} />
      <div className="developer-credit">
        {t('developed_by')}
      </div>
    </>
  );
}

export default App;
