import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AuthProvider from './session/AuthProvider.jsx'
import JpoProvider from './session/JpoProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* AuthProvider : utilisateur connecté, accessible dans tout le site */}
    <AuthProvider>
      {/* JpoProvider : la JPO en cours et si ses inscriptions sont ouvertes */}
      <JpoProvider>
        <App />
      </JpoProvider>
    </AuthProvider>
  </StrictMode>,
)
