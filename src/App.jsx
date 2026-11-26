import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { TrafficProvider } from './context/TrafficContext'
import Navbar from './components/Navbar'
import AnomalyModal from './components/AnomalyModal'
import LiveDashboard from './pages/LiveDashboard'
import AnomalyArchive from './pages/AnomalyArchive'
import './App.css'

export default function App() {
  return (
    <TrafficProvider>
      <Router>
        <div className="app-layout">
          {/* Top Navigation */}
          <Navbar />

          {/* Main Route Content */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<LiveDashboard />} />
              <Route path="/anomalies" element={<AnomalyArchive />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Instant Anomaly Alert Pop-up Modal */}
          <AnomalyModal />
        </div>
      </Router>
    </TrafficProvider>
  )
}
