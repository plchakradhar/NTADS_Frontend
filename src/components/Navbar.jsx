import { NavLink } from 'react-router-dom'
import { Activity, ShieldAlert, Radio } from 'lucide-react'
import { useTraffic } from '../context/TrafficContext'
import './Navbar.css'

export default function Navbar() {
  const { isConnected, stats } = useTraffic()

  return (
    <header className="navbar-container">
      <div className="navbar-left">
        <div className="navbar-brand-icon">
          <Radio size={22} />
        </div>
        <div>
          <h1 className="navbar-brand-title">Network Anomaly Detection System</h1>
          <p className="navbar-brand-sub">Edge Sensing (RPi4) &bull; ML Classification &bull; Spring Boot</p>
        </div>
      </div>

      <nav className="navbar-nav">
        <NavLink
          to="/"
          className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
        >
          <Activity size={17} /> Live Stream
        </NavLink>
        <NavLink
          to="/anomalies"
          className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
        >
          <ShieldAlert size={17} /> Anomaly Archive
          {stats.totalAnomalyFlows > 0 && (
            <span className="navbar-badge">{stats.totalAnomalyFlows}</span>
          )}
        </NavLink>
      </nav>

      <div className="navbar-right">
        <div className="status-pill">
          <div className={`status-dot ${isConnected ? 'online' : 'offline'}`} />
          <span>{isConnected ? 'Edge Sensor Online' : 'Connecting to Server...'}</span>
        </div>
      </div>
    </header>
  )
}
