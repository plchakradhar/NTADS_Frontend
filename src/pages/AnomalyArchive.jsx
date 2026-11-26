import { useState } from 'react'
import { ShieldAlert, Database, Search, AlertTriangle, RefreshCw } from 'lucide-react'
import { useTraffic } from '../context/TrafficContext'
import './AnomalyArchive.css'

export default function AnomalyArchive() {
  const { anomaliesArchive, setModalAnomaly, loadInitialData } = useTraffic()
  const [searchTerm, setSearchTerm] = useState('')

  const filteredAnomalies = anomaliesArchive.filter((anom) => {
    const q = searchTerm.toLowerCase()
    return (
      anom.srcIp?.toLowerCase().includes(q) ||
      anom.dstIp?.toLowerCase().includes(q) ||
      anom.attackType?.toLowerCase().includes(q) ||
      anom.protocol?.toLowerCase().includes(q) ||
      anom.severity?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="archive-container">
      {/* Banner / Info Header */}
      <div className="archive-header-card">
        <div className="archive-header-left">
          <div className="archive-icon">
            <ShieldAlert size={28} />
          </div>
          <div>
            <h2 className="archive-title">Permanent Anomaly Database Archive</h2>
            <p className="archive-subtitle">
              Persisted in PostgreSQL <code className="mono">anomaly_traffic</code> table &bull; Kept indefinitely for security investigations
            </p>
          </div>
        </div>

        <div className="archive-header-right">
          <div className="archive-stat-box">
            <span className="stat-num">{anomaliesArchive.length}</span>
            <span className="stat-label">Total Persistent Incidents</span>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="archive-filter-bar">
        <div className="search-input-box">
          <Search size={16} color="var(--text-dim)" />
          <input
            type="text"
            placeholder="Search by IP, Protocol, Severity, or Attack Type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <button className="refresh-btn" onClick={loadInitialData} title="Refresh database records">
          <RefreshCw size={15} /> Refresh DB
        </button>
      </div>

      {/* Anomaly Archive Table */}
      <div className="table-container">
        <table className="traffic-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Time Detected</th>
              <th>Severity</th>
              <th>Review Status</th>
              <th>Attack Classification</th>
              <th>Source IP : Port</th>
              <th>Destination IP : Port</th>
              <th>Protocol</th>
              <th>Total Volume</th>
              <th>Duration</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredAnomalies.length === 0 ? (
              <tr>
                <td colSpan="11" className="empty-table-cell">
                  {searchTerm
                    ? 'No matching anomaly records found.'
                    : 'No anomalies recorded yet in the permanent PostgreSQL archive.'}
                </td>
              </tr>
            ) : (
              filteredAnomalies.map((anom) => (
                <tr
                  key={anom.id || anom.timestamp}
                  className="anomaly-row"
                  onClick={() => setModalAnomaly(anom)}
                >
                  <td className="mono" style={{ color: 'var(--text-dim)' }}>
                    #{anom.id || 'LIVE'}
                  </td>
                  <td className="mono" style={{ fontSize: '0.8rem' }}>
                    {anom.timestamp ? new Date(anom.timestamp).toLocaleString() : '--'}
                  </td>
                  <td>
                    <span className="badge badge-anomaly">
                      <AlertTriangle size={12} /> {anom.severity || 'CRITICAL'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        anom.reviewStatus === 'FALSE_POSITIVE'
                          ? 'badge-normal'
                          : anom.reviewStatus === 'CONFIRMED_ATTACK'
                            ? 'badge-anomaly'
                            : 'badge-protocol'
                      }`}
                    >
                      {anom.reviewStatus || 'UNREVIEWED'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: '#fca5a5' }}>
                    {anom.attackType || 'Volumetric Spike'}
                  </td>
                  <td className="mono">
                    {anom.srcIp}:{anom.srcPort}
                  </td>
                  <td className="mono">
                    {anom.dstIp}:{anom.dstPort}
                  </td>
                  <td>
                    <span className="badge badge-protocol">{anom.protocol}</span>
                  </td>
                  <td className="mono">{anom.totalBytes?.toLocaleString()} B</td>
                  <td className="mono">{anom.duration ? `${anom.duration.toFixed(2)}s` : '0.00s'}</td>
                  <td>
                    <button
                      className="sim-btn sim-btn-anomaly"
                      style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setModalAnomaly(anom)
                      }}
                    >
                      Forensics
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
