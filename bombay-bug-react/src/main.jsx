import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/react-polish.css'
import App from './App.jsx'
import { loadSiteSettings, watchSiteSettings } from './studio/siteSettings.jsx'

// Keep the public site usable while published settings load on a slow connection.
watchSiteSettings()
const start = new Promise(resolve => setTimeout(resolve, 500))
Promise.race([start, loadSiteSettings()]).then(() => createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
))
