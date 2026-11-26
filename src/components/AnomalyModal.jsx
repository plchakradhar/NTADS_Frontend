import { AlertTriangle, X, Database, ShieldAlert, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useTraffic } from '../context/TrafficContext'
import './AnomalyModal.css'

export default function AnomalyModal() {
  const { modalAnomaly, setModalAnomaly, reviewAnomaly } = useTraffic()

  if (!modalAnomaly) return null

  return (
    <div className="modal-overlay" onClick={() => setModalAnomaly(null)}>
      <div className="modal-content animate-modal anomaly-pulse" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-alert-icon">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 className="modal-title">ANOMALY DETECTED!</h3>
              <p className="modal-subtitle">
                Immediate Traffic Threat Alert &bull; Severity: {modalAnomaly.severity || 'CRITICAL'}
              </p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={() => setModalAnomaly(null)}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Attack Pattern details */}
          <div className="attack-description-box">
            <div className="attack-title">
              <ShieldAlert size={16} />
              <span>{modalAnomaly.attackType || 'Suspicious Traffic Pattern'}</span>
            </div>
            <div className="attack-text">
              {modalAnomaly.details || 'Machine learning model on Raspberry Pi classified this flow as an anomaly exceeding the normal learned baseline.'}
            </div>
          </div>

          {/* Forensic telemetry grid */}
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Source IP : Port</div>
              <div className="detail-value text-red">
                {modalAnomaly.srcIp} : {modalAnomaly.srcPort || 'N/A'}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Destination IP : Port</div>
              <div className="detail-value">
                {modalAnomaly.dstIp} : {modalAnomaly.dstPort || 'N/A'}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Protocol</div>
              <div className="detail-value">{modalAnomaly.protocol}</div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Flow Duration</div>
              <div className="detail-value">
                {modalAnomaly.duration ? `${modalAnomaly.duration.toFixed(3)}s` : '0.00s'}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Packet Count</div>
              <div className="detail-value">{modalAnomaly.packetCount?.toLocaleString()} packets</div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Total Volume</div>
              <div className="detail-value">{modalAnomaly.totalBytes?.toLocaleString()} Bytes</div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Packets Per Second</div>
              <div className="detail-value">
                {modalAnomaly.packetsPerSecond ? Math.round(modalAnomaly.packetsPerSecond).toLocaleString() : 'N/A'} pkt/s
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Bytes Per Second</div>
              <div className="detail-value">
                {modalAnomaly.bytesPerSecond ? Math.round(modalAnomaly.bytesPerSecond).toLocaleString() : 'N/A'} B/s
              </div>
            </div>
          </div>

          {/* PostgreSQL Storage Notice */}
          <div className="retention-note">
            <Database size={16} color="#c084fc" />
            <span>
              <strong>Database Storage:</strong> This record is stored <strong>permanently</strong> in the PostgreSQL <code className="mono">anomaly_traffic</code> table.
            </span>
          </div>

          <div className="modal-footer" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
            {modalAnomaly.id && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  className="sim-btn sim-btn-anomaly"
                  onClick={() => reviewAnomaly(modalAnomaly.id, 'CONFIRMED_ATTACK')}
                  disabled={modalAnomaly.reviewStatus === 'CONFIRMED_ATTACK'}
                  style={{ opacity: modalAnomaly.reviewStatus === 'CONFIRMED_ATTACK' ? 0.6 : 1 }}
                >
                  <CheckCircle2 size={15} />
                  {modalAnomaly.reviewStatus === 'CONFIRMED_ATTACK' ? 'Confirmed Attack' : 'Confirm Attack'}
                </button>
                <button
                  className="sim-btn sim-btn-normal"
                  onClick={() => reviewAnomaly(modalAnomaly.id, 'FALSE_POSITIVE')}
                  disabled={modalAnomaly.reviewStatus === 'FALSE_POSITIVE'}
                  style={{ opacity: modalAnomaly.reviewStatus === 'FALSE_POSITIVE' ? 0.6 : 1 }}
                >
                  <ShieldCheck size={15} />
                  {modalAnomaly.reviewStatus === 'FALSE_POSITIVE' ? 'Marked Safe' : 'Mark as Safe (False Positive)'}
                </button>
              </div>
            )}
            <button className="btn-ack" onClick={() => setModalAnomaly(null)}>
              Acknowledge &amp; Dismiss Alert
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
