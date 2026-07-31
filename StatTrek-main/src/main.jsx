import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../layer 5/index.css'
import App from '../layer 5/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
