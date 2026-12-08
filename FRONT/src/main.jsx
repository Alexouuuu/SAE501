import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AuthProvider from './context/AuthProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* AuthProvider autour de tout le site : useAuth() marche dans n'importe quel composant */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
