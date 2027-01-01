import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import '../index.css'
import Display from '../pages/Display'

/* The lobby's screen on its own, so it can be published without the rest of the website. */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/display/:uuid?" element={<Display />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
