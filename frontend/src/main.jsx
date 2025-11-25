import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/App.css'
import { debugIndexedDB } from './utils/debugStorage.js'

console.log('[MAIN] Application initializing...')

// Make debug function available in console
window.debugIndexedDB = debugIndexedDB

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

console.log('[MAIN] Application loaded and rendered')
console.log('[MAIN] DEBUG: Run window.debugIndexedDB() in console to check storage')
