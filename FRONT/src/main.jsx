import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AuthProvider from './session/AuthProvider.jsx'
import JpoProvider from './session/JpoProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* AuthProvider autour de tout le site, permet de savoir si l'utilisateur est connecté */}
    <AuthProvider>
      {/* JpoProvider : la JPO en cours et si ses inscriptions sont ouvertes */}
      <JpoProvider>
        <App />
      </JpoProvider>
    </AuthProvider>
  </StrictMode>,
)
