import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './paper.css'
import './paper'
import './i18n'
import App from './App.tsx'

// Remove the legacy plaintext biometric cache, including on desktop upgrades.
localStorage.removeItem('aegis_master');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
