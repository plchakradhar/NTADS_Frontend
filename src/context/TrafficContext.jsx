import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

const TrafficContext = createContext(null)
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080').replace(/\/+$/, '')

export function TrafficProvider({ children }) {
  const [trafficFeed, setTrafficFeed] = useState([])
  const [anomaliesArchive, setAnomaliesArchive] = useState([])
  const [connectedDevices, setConnectedDevices] = useState([])
  const [stats, setStats] = useState({ totalNormalFlows: 0, totalAnomalyFlows: 0, totalFlows: 0, retentionDays: 7 })
  const [isConnected, setIsConnected] = useState(false)
  const [modalAnomaly, setModalAnomaly] = useState(null)
  const [isAutoSimulating, setIsAutoSimulating] = useState(false)
  const autoSimRef = useRef(null)

  // Web Audio Context for Anomaly Chime
  const playAnomalyBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime)
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1)
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.4)
    } catch {
      // Audio context might be restricted before interaction
    }
  }

  const loadInitialData = async () => {
    try {
      const [statsRes, anomaliesRes, normalRes, devicesRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/traffic/stats`),
        fetch(`${BACKEND_URL}/api/traffic/anomalies`),
        fetch(`${BACKEND_URL}/api/traffic/recent-normal`),
        fetch(`${BACKEND_URL}/api/devices`)
      ])

      if (statsRes.ok) {
        const s = await statsRes.json()
        setStats(s)
      }
      if (anomaliesRes.ok) {
        const anom = await anomaliesRes.json()
        setAnomaliesArchive(anom)
      }
      if (normalRes.ok) {
        const norm = await normalRes.json()
        setTrafficFeed(norm)
      }
      if (devicesRes.ok) {
        const dev = await devicesRes.json()
        setConnectedDevices(dev.devices || [])
      }
    } catch (err) {
      console.warn('Initial data load notice:', err.message)
    }
  }

  useEffect(() => {
    loadInitialData()

    // Using SockJS factory with window.global protected
    const stompClient = new Client({
      webSocketFactory: () => new SockJS(`${BACKEND_URL}/ws-traffic`),
      reconnectDelay: 3000,
      debug: () => {},
      onConnect: () => {
        setIsConnected(true)

        // Subscribe to all traffic stream
        stompClient.subscribe('/topic/traffic', (message) => {
          if (message.body) {
            const flow = JSON.parse(message.body)
            setTrafficFeed((prev) => [flow, ...prev.slice(0, 99)])

            setStats((prev) => {
              const isAnom = flow.status === 'ANOMALY'
              return {
                ...prev,
                totalNormalFlows: isAnom ? prev.totalNormalFlows : prev.totalNormalFlows + 1,
                totalAnomalyFlows: isAnom ? prev.totalAnomalyFlows + 1 : prev.totalAnomalyFlows,
                totalFlows: prev.totalFlows + 1
              }
            })
          }
        })

        // Subscribe to high-priority anomalies for Instant Red Modal
        stompClient.subscribe('/topic/anomalies', (message) => {
          if (message.body) {
            const anomalyFlow = JSON.parse(message.body)
            setModalAnomaly(anomalyFlow)
            setAnomaliesArchive((prev) => [anomalyFlow, ...prev])
            playAnomalyBeep()
          }
        })

        // Subscribe to connected hotspot devices updates
        stompClient.subscribe('/topic/devices', (message) => {
          if (message.body) {
            const data = JSON.parse(message.body)
            setConnectedDevices(data.devices || [])
          }
        })
      },
      onDisconnect: () => {
        setIsConnected(false)
      },
      onStompError: (frame) => {
        console.error('STOMP protocol error:', frame)
      }
    })

    stompClient.activate()

    return () => {
      stompClient.deactivate()
    }
  }, [])

  // Auto Simulation Interval
  useEffect(() => {
    if (isAutoSimulating) {
      autoSimRef.current = setInterval(() => {
        const isAnom = Math.random() < 0.25
        triggerSimulation(isAnom ? 'ANOMALY' : 'NORMAL')
      }, 3500)
    } else if (autoSimRef.current) {
      clearInterval(autoSimRef.current)
    }
    return () => {
      if (autoSimRef.current) clearInterval(autoSimRef.current)
    }
  }, [isAutoSimulating])

  const triggerSimulation = async (type) => {
    try {
      await fetch(`${BACKEND_URL}/api/traffic/simulate?type=${type}`, { method: 'POST' })
    } catch (err) {
      console.error('Simulation error:', err)
    }
  }

  const triggerCleanup = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/traffic/cleanup-now?days=7`, { method: 'POST' })
      const data = await res.json()
      alert(`Cleanup Result: ${data.message} (Deleted: ${data.deletedCount} rows)`)
      loadInitialData()
    } catch {
      alert('Failed to trigger retention cleanup')
    }
  }

  const reviewAnomaly = async (id, decision) => {
    if (!id) return
    try {
      const res = await fetch(`${BACKEND_URL}/api/traffic/anomalies/${id}/review?decision=${decision}`, {
        method: 'PATCH'
      })
      if (!res.ok) throw new Error('Review request failed')
      const updated = await res.json()
      setAnomaliesArchive((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setModalAnomaly((prev) => (prev && prev.id === updated.id ? updated : prev))
    } catch (err) {
      console.error('Review error:', err)
      alert('Failed to save anomaly review decision')
    }
  }

  return (
    <TrafficContext.Provider
      value={{
        trafficFeed,
        anomaliesArchive,
        connectedDevices,
        stats,
        isConnected,
        modalAnomaly,
        setModalAnomaly,
        isAutoSimulating,
        setIsAutoSimulating,
        triggerSimulation,
        triggerCleanup,
        reviewAnomaly,
        loadInitialData
      }}
    >
      {children}
    </TrafficContext.Provider>
  )
}

export function useTraffic() {
  const context = useContext(TrafficContext)
  if (!context) {
    throw new Error('useTraffic must be used within a TrafficProvider')
  }
  return context
}
