import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { desktopCrypto } from '../nativeCrypto';

export default function ClosePrompt({ writes }: { writes: React.RefObject<Promise<void>> }) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let stop: (() => void) | undefined;
    async function listen() {
      if (!await desktopCrypto() || disposed) return;
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      const unlisten = await getCurrentWindow().onCloseRequested(event => {
        event.preventDefault();
        if (disposed || dialog.current?.open) return;
        setFailed(false);
        dialog.current?.showModal();
      });
      if (disposed) unlisten();
      else stop = unlisten;
    }
    void listen().catch(() => console.error('Could not register window close prompt'));
    return () => { disposed = true; stop?.(); };
  }, []);

  async function quit() {
    if (busy) return;
    setBusy(true);
    try {
      let pending;
      do {
        pending = writes.current;
        await pending;
      } while (pending !== writes.current);
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().destroy();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return <dialog ref={dialog} className="paper-quit" aria-labelledby="quit-title"
    onKeyDown={e=>e.stopPropagation()} onCancel={e=>{if(busy)e.preventDefault();}}>
    <h2 id="quit-title">{t('quit_question')}</h2>
    {failed && <p role="alert">{t('error')}</p>}
    <div>
      <button className="neon-btn" disabled={busy} onClick={()=>dialog.current?.close()}>{t('cancel')}</button>
      <button className="neon-btn primary" disabled={busy} onClick={quit}>{t('quit_app')}</button>
    </div>
  </dialog>;
}
