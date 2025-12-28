import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Disabled StrictMode to prevent duplicate API calls during development
// StrictMode deliberately double-invokes effects, which triggers rate limiting
createRoot(document.getElementById('root')!).render(
  <App />
)
