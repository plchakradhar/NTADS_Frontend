import {
  Activity,
  ShieldCheck,
  ShieldAlert,
  Clock,
  AlertTriangle,
  Play,
  Square,
  Trash2,
  RefreshCw
} from 'lucide-react'
import { useTraffic } from '../context/TrafficContext'
import './LiveDashboard.css'

export default function LiveDashboard() {
  const {
    trafficFeed,
    stats,
    setModalAnomaly,
    isAutoSimulating,
    setIsAutoSimulating,
    triggerSimulation,
    triggerCleanup,
    loadInitialData
  } = useTraffic()

  return (
    <div className="live-page-container">
      {/* Metric Cards Grid */}
      <section className="metrics-grid">
        <div className="metric-card info">
          <div>
            <div className="metric-label">Total Traffic Flows</div>
            <div className="metric-val">{stats.totalFlows}</div>
          </div>
          <div className="metric-icon-box">
            <Activity color="#06b6d4" size={24} />
          </div>
        </div>

        <div className="metric-card normal">
          <div>
            <div className="metric-label">Normal Traffic (Green)</div>
            <div className="metric-val" style={{ color: 'var(--normal-green)' }}>
              {stats.totalNormalFlows}
            </div>
          </div>
          <div className="metric-icon-box">
            <ShieldCheck color="var(--normal-green)" size={24} />
          </div>
        </div>

        <div className="metric-card anomaly">
          <div>
            <div className="metric-label">Anomalies Detected (Red)</div>
            <div className="metric-val" style={{ color: 'var(--anomaly-red)' }}>
              {stats.totalAnomalyFlows}
            </div>
          </div>
          <div className="metric-icon-box">
            <ShieldAlert color="var(--anomaly-red)" size={24} />
          </div>
        </div>

        <div className="metric-card retention">
          <div>
            <div className="metric-label">Normal Retention Policy</div>
            <div className="metric-val" style={{ fontSize: '1.2rem', color: '#c084fc' }}>
              7-Day Auto Purge
            </div>
          </div>
          <div className="metric-icon-box">
            <Clock color="#c084fc" size={24} />
          </div>
        </div>
      </section>

      {/* Action / Simulation Bar */}
      <div className="actions-bar">
        <div className="stream-status-tag">
          <Activity size={18} color="var(--accent-cyan)" />
          <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Live Network Flow Feed</span>
          <span className="stream-badge-count">{trafficFeed.length} active</span>
        </div>

        <div className="simulation-controls">
          <button
            className="sim-btn sim-btn-normal"
            onClick={() => triggerSimulation('NORMAL')}
            title="Inject a normal flow"
          >
            + Normal Flow (Green)
          </button>
          <button
            className="sim-btn sim-btn-anomaly"
            onClick={() => triggerSimulation('ANOMALY')}
            title="Inject an anomaly attack flow"
          >
            <AlertTriangle size={15} /> + Anomaly (Red Alert)
          </button>

          <button
            className={`sim-btn auto-toggle ${isAutoSimulating ? 'on' : ''}`}
            onClick={() => setIsAutoSimulating(!isAutoSimulating)}
          >
            {isAutoSimulating ? <Square size={14} /> : <Play size={14} />}
            {isAutoSimulating ? 'Stop Auto-Feed' : 'Start Auto-Feed'}
          </button>

          <button
            className="sim-btn auto-toggle"
            onClick={triggerCleanup}
            title="Trigger automated 7-day retention cleanup on PostgreSQL"
          >
            <Trash2 size={14} /> Purge &gt;7d
          </button>

          <button
            className="sim-btn auto-toggle"
            onClick={loadInitialData}
            title="Refresh statistics"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Traffic Table */}
      <div className="table-container">
        <table className="traffic-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Classification</th>
              <th>Source IP : Port</th>
              <th>Destination IP : Port</th>
              <th>Protocol</th>
              <th>Packets</th>
              <th>Total Volume</th>
              <th>Rate (Pkt/s)</th>
              <th>Duration</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {trafficFeed.length === 0 ? (
              <tr>
                <td colSpan="10" className="empty-table-cell">
                  No network traffic observed yet. Use the simulation buttons above or connect the Raspberry Pi edge sensor.
                </td>
              </tr>
            ) : (
              trafficFeed.map((flow, idx) => {
                const isAnom = flow.status === 'ANOMALY'
                return (
                  <tr
                    key={flow.id || `${flow.timestamp}-${idx}`}
                    className={isAnom ? 'anomaly-row' : 'normal-row'}
                    onClick={() => isAnom && setModalAnomaly(flow)}
                  >
                    <td className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {flow.timestamp ? new Date(flow.timestamp).toLocaleTimeString() : '--:--:--'}
                    </td>
                    <td>
                      <span className={`badge ${isAnom ? 'badge-anomaly' : 'badge-normal'}`}>
                        {isAnom ? <AlertTriangle size={12} /> : <ShieldCheck size={12} />}
                        {flow.status}
                      </span>
                    </td>
                    <td className="mono">
                      {flow.srcIp}
                      <span style={{ color: 'var(--text-dim)' }}>:{flow.srcPort || '—'}</span>
                    </td>
                    <td className="mono">
                      {flow.dstIp}
                      <span style={{ color: 'var(--text-dim)' }}>:{flow.dstPort || '—'}</span>
                    </td>
                    <td>
                      <span className="badge badge-protocol">{flow.protocol}</span>
                    </td>
                    <td className="mono">{flow.packetCount?.toLocaleString() || 0}</td>
                    <td className="mono">{flow.totalBytes?.toLocaleString() || 0} B</td>
                    <td className="mono">{flow.packetsPerSecond ? Math.round(flow.packetsPerSecond).toLocaleString() : 0}</td>
                    <td className="mono">{flow.duration ? `${flow.duration.toFixed(2)}s` : '0.00s'}</td>
                    <td>
                      {isAnom && (
                        <button
                          className="sim-btn sim-btn-anomaly"
                          style={{ padding: '0.2rem 0.6rem', fontSize: '0.72rem' }}
                          onClick={(e) => {
                            e.stopPropagation()
                            setModalAnomaly(flow)
                          }}
                        >
                          Inspect Alert
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
