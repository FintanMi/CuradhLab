import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './Layout'
import Dashboard from './Dashboard'
import VideoUpload from './VideoUpload'
import AnalysisDetail from './AnalysisDetail'
import SessionComparison from './SessionComparison'
import Experiments from './Experiments'
import './App.css'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<VideoUpload />} />
          <Route path="/analysis/:sessionId" element={<AnalysisDetail />} />
          <Route path="/comparison" element={<SessionComparison />} />
          <Route path="/experiments" element={<Experiments />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
