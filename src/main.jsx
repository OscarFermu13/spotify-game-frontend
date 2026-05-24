import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import './config/axios';

import App from './App'
import SessionPlay from './pages/SessionPlay'
import Leaderboards from './pages/Leaderboards'
import Packs from './pages/Packs'
import Login from './pages/Login'
import ErrorBoundary from './components/ErrorBoundary'
import ErrorPage from './components/ErrorPage'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/session/:id" element={<SessionPlay />} />
          <Route path="/leaderboards" element={<Leaderboards />} />
          <Route path="/packs" element={<Packs />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<ErrorPage status={404} />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>
);
