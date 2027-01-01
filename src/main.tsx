import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './theatre.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline copy. Not in the hosted preview, which has its own address rules.
if (import.meta.env.PROD && !import.meta.env.VITE_MEMORY && 'serviceWorker' in navigator) {
  addEventListener('load', () => setTimeout(async () => {
    try {
      const base = new URL('./', document.baseURI).pathname
      await navigator.serviceWorker.register(`${base}sw.js`, { scope: base })
      const reg = await navigator.serviceWorker.ready
      // everything loaded so far, plus the pages fetched quietly in advance
      setTimeout(() => reg.active?.postMessage([location.origin + base, ...new Set(performance.getEntriesByType('resource').map((r) => r.name).filter((n) => n.startsWith(location.origin + base)))]), 9000)
    } catch { /* the site works the same without it */ }
  }, 1500))
}
