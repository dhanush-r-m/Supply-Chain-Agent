'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Alert {
  id: string
  risk_score: number
  message: string
  status: string
  created_at: string
}

export default function MonitorPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [lastScan, setLastScan] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<any>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    fetchAlerts()
  }, [])

  // Animate progress bar during scan
  useEffect(() => {
    if (!scanning) { setProgress(0); return }
    const interval = setInterval(() => {
      setProgress(p => p < 90 ? p + Math.random() * 8 : p)
    }, 800)
    return () => clearInterval(interval)
  }, [scanning])

  async function fetchAlerts() {
    setLoading(true)
    const res = await fetch('/api/alerts')
    const data = await res.json()
    setAlerts(data.alerts || [])
    setLoading(false)
  }

  async function triggerScan() {
    setScanning(true)
    setScanResult(null)
    setProgress(0)
    try {
      const res = await fetch('/api/monitor', { method: 'POST' })
      const data = await res.json()
      setProgress(100)
      setScanResult(data)
      setLastScan(new Date().toLocaleTimeString())
      await fetchAlerts()
    } catch (error) {
      console.error('Scan failed:', error)
    } finally {
      setScanning(false)
    }
  }

  const getRiskColor = (score: number) => {
    if (score >= 8) return '#ff716b'
    if (score >= 5) return '#feaa00'
    return '#38f9b2'
  }

  const getRiskLabel = (score: number) => {
    if (score >= 8) return 'HIGH'
    if (score >= 5) return 'MEDIUM'
    return 'LOW'
  }

  const getIcon = (message: string) => {
    if (message.toLowerCase().includes('weather') || message.toLowerCase().includes('cyclone')) return '🌀'
    if (message.toLowerCase().includes('rain')) return '🌧️'
    if (message.toLowerCase().includes('port') || message.toLowerCase().includes('logistics')) return '🚢'
    if (message.toLowerCase().includes('news') || message.toLowerCase().includes('strike')) return '📰'
    return '⚠️'
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0e12; font-family: 'Inter', sans-serif; }
        .pulse { animation: pulse 2s infinite; }
        .ping { animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes ping { 0%{transform:scale(1);opacity:1} 75%,100%{transform:scale(2);opacity:0} }
        .shimmer {
          background: linear-gradient(90deg, transparent, rgba(56,249,178,0.08), transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .alert-card { transition: background 0.2s ease; }
        .alert-card:hover { background: #1e1f25 !important; }
        .scan-btn { transition: all 0.2s ease; }
        .scan-btn:active { transform: scale(0.95); }
        .sidebar-link { transition: all 0.2s ease; }
        .sidebar-link:hover { background: #1e1f25; opacity: 1 !important; }
      `}</style>

      <div style={{ display: 'flex', minHeight: '100vh', background: '#0d0e12', color: '#faf8fe' }}>

        {/* Sidebar */}
        <aside style={{
          width: 256,
          background: '#121318',
          boxShadow: '8px 0 32px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          zIndex: 40,
        }}>
          <div style={{ padding: '32px 32px 16px' }}>
            <h1 style={{
              fontFamily: 'Space Grotesk',
              fontWeight: 900,
              color: '#00e6a1',
              fontSize: 24,
              letterSpacing: '-0.04em',
            }}>
              SupplyGuard AI
            </h1>
            <p style={{
              fontSize: 10,
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              color: '#abaab0',
              marginTop: 4,
              opacity: 0.6,
            }}>
              Active Monitoring
            </p>
          </div>

          <nav style={{ flex: 1, marginTop: 16 }}>
            {[
              { label: 'Dashboard', icon: '🏠', href: '/', active: false },
              { label: 'Monitor Agent', icon: '🔍', href: '/monitor', active: true },
              { label: 'Risk Scoring', icon: '⚠️', href: '/risk', active: false },
              { label: 'Suppliers', icon: '📦', href: '/suppliers', active: false },
              { label: 'Orders', icon: '📋', href: '/orders', active: false },
              { label: 'Alerts', icon: '🚨', href: '/alerts', active: false },
            ].map(item => (
              <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                <div className="sidebar-link" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '12px 24px',
                  color: item.active ? '#38f9b2' : '#faf8fe',
                  opacity: item.active ? 1 : 0.5,
                  background: item.active ? '#18191e' : 'transparent',
                  borderLeft: item.active ? '4px solid #00e6a1' : '4px solid transparent',
                  cursor: 'pointer',
                }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span style={{
                    fontFamily: 'Inter',
                    fontWeight: 500,
                    fontSize: 12,
                    letterSpacing: '0.05em',
                  }}>
                    {item.label}
                  </span>
                </div>
              </Link>
            ))}
          </nav>

          {/* AI Core badge */}
          <div style={{ padding: '24px', borderTop: '1px solid rgba(71,72,76,0.2)' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              borderRadius: 12,
              background: '#18191e',
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(24,235,165,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}>
                🤖
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#faf8fe' }}>AI Core Alpha</p>
                <p style={{ fontSize: 9, color: '#38f9b2' }}>Neural Link Active</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main style={{ marginLeft: 256, flex: 1, display: 'flex', flexDirection: 'column' }}>

          {/* Header */}
          <header style={{
            position: 'sticky',
            top: 0,
            zIndex: 30,
            background: '#0d0e12',
            borderBottom: '1px solid rgba(71,72,76,0.1)',
            padding: '24px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <Link href="/dashboard" style={{
                color: 'rgba(250,248,254,0.7)',
                fontSize: 12,
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                textDecoration: 'none',
                marginBottom: 4,
              }}>
                ← Back to Dashboard
              </Link>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                <h2 style={{
                  fontFamily: 'Space Grotesk',
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#00e6a1',
                  letterSpacing: '-0.02em',
                }}>
                  Monitor Agent
                </h2>
                <span style={{ color: '#abaab0', fontSize: 14, fontWeight: 300 }}>
                  Real-time disruption detection from news + weather
                </span>
              </div>
            </div>

            <button
              onClick={triggerScan}
              disabled={scanning}
              className="scan-btn"
              style={{
                background: scanning
                  ? '#1e1f25'
                  : 'linear-gradient(135deg, #38f9b2 0%, #18eba5 100%)',
                color: scanning ? '#abaab0' : '#005036',
                border: 'none',
                borderRadius: 999,
                padding: '12px 24px',
                fontWeight: 700,
                fontSize: 14,
                cursor: scanning ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: scanning ? 'none' : '0 8px 32px rgba(0,230,161,0.2)',
              }}
            >
              {scanning ? '⏳ Scanning...' : '▶ Run Scan Now'}
            </button>
          </header>

          <div style={{ flex: 1, padding: '32px', maxWidth: 960, width: '100%', margin: '0 auto' }}>

            {/* Scanning State */}
            {scanning && (
              <div style={{
                position: 'relative',
                background: '#18191e',
                borderRadius: 16,
                border: '1px solid rgba(56,249,178,0.1)',
                padding: 40,
                textAlign: 'center',
                marginBottom: 32,
                overflow: 'hidden',
              }}>
                <div className="shimmer" style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  opacity: 0.3,
                }}/>
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'rgba(56,249,178,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px',
                  position: 'relative',
                  fontSize: 28,
                }}>
                  <div className="ping" style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    border: '1px solid rgba(56,249,178,0.3)',
                  }}/>
                  🔍
                </div>
                <h3 style={{
                  fontFamily: 'Space Grotesk',
                  fontSize: 18,
                  fontWeight: 700,
                  marginBottom: 8,
                }}>
                  Agent is scanning all suppliers via NewsAPI + OpenWeather...
                </h3>
                <p style={{ color: '#abaab0', fontSize: 14, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
                  Analyzing global distribution hubs for meteorological and geopolitical risks.
                </p>
                <div style={{
                  width: '100%',
                  maxWidth: 480,
                  margin: '0 auto',
                  background: '#24252b',
                  borderRadius: 999,
                  height: 6,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: '#38f9b2',
                    borderRadius: 999,
                    boxShadow: '0 0 12px rgba(56,249,178,0.5)',
                    transition: 'width 0.8s ease',
                  }}/>
                </div>
                <div style={{
                  marginTop: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  maxWidth: 480,
                  margin: '12px auto 0',
                }}>
                  <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'rgba(56,249,178,0.6)', letterSpacing: '0.1em' }}>
                    ESTABLISHING API HANDSHAKE...
                  </span>
                  <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'rgba(56,249,178,0.6)' }}>
                    {Math.round(progress)}% COMPLETE
                  </span>
                </div>
              </div>
            )}

            {/* Success Banner */}
            {scanResult && !scanning && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                background: 'rgba(56,249,178,0.08)',
                border: '1px solid rgba(56,249,178,0.2)',
                borderRadius: 12,
                padding: '16px 24px',
                marginBottom: 32,
              }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(56,249,178,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  flexShrink: 0,
                }}>
                  ✅
                </div>
                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ color: '#38f9b2', fontWeight: 500, fontSize: 14 }}>
                    Scan Complete — <strong>{lastScan}</strong>. Checked {scanResult.checked} suppliers • Found {scanResult.disruptions} disruption(s).
                  </p>
                  <button style={{
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: '#38f9b2',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}>
                    View Log
                  </button>
                </div>
              </div>
            )}

            {/* Active Alerts */}
            <section style={{ marginBottom: 32 }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                marginBottom: 24,
              }}>
                <div>
                  <h2 style={{
                    fontFamily: 'Space Grotesk',
                    fontSize: 28,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                  }}>
                    Active Alerts
                  </h2>
                  <p style={{ color: '#abaab0', fontSize: 14 }}>
                    Action required for high-risk detected anomalies
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['All Sources', 'Severity: All'].map(btn => (
                    <button key={btn} style={{
                      background: '#1e1f25',
                      border: '1px solid rgba(71,72,76,0.3)',
                      borderRadius: 8,
                      padding: '8px 16px',
                      fontSize: 12,
                      fontWeight: 500,
                      color: '#faf8fe',
                      cursor: 'pointer',
                    }}>
                      {btn}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <p style={{ color: '#abaab0' }}>Loading alerts...</p>
              ) : alerts.length === 0 ? (
                <div style={{
                  background: '#18191e',
                  borderRadius: 16,
                  border: '1px solid rgba(71,72,76,0.2)',
                  padding: 48,
                  textAlign: 'center',
                }}>
                  <p style={{ fontSize: 32, marginBottom: 12 }}>✅</p>
                  <p style={{ color: '#abaab0', fontSize: 16, fontWeight: 600 }}>
                    No active alerts — supply chain is healthy
                  </p>
                  <p style={{ color: '#47484c', fontSize: 13, marginTop: 8 }}>
                    Click "Run Scan Now" to check for disruptions
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {alerts.map(alert => (
                    <div key={alert.id} className="alert-card" style={{
                      background: '#18191e',
                      borderRadius: 12,
                      borderLeft: `6px solid ${getRiskColor(alert.risk_score)}`,
                      boxShadow: `0 8px 32px ${getRiskColor(alert.risk_score)}10`,
                      padding: 24,
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 16,
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: 999,
                            background: `${getRiskColor(alert.risk_score)}20`,
                            color: getRiskColor(alert.risk_score),
                            fontSize: 10,
                            fontWeight: 900,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                          }}>
                            {alert.risk_score}/10 {getRiskLabel(alert.risk_score)}
                          </span>
                          <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            color: alert.status === 'unread' ? '#feaa00' : '#abaab0',
                          }}>
                            <span style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              background: alert.status === 'unread' ? '#feaa00' : '#abaab0',
                              display: 'inline-block',
                            }}/>
                            {alert.status === 'unread' ? 'Unread' : 'Read'}
                          </span>
                        </div>
                        <span style={{
                          fontSize: 10,
                          fontFamily: 'monospace',
                          color: '#abaab0',
                          opacity: 0.6,
                          textTransform: 'uppercase',
                        }}>
                          {new Date(alert.created_at).toLocaleTimeString()}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                        <div style={{
                          padding: 12,
                          borderRadius: 8,
                          background: '#24252b',
                          fontSize: 24,
                          flexShrink: 0,
                        }}>
                          {getIcon(alert.message)}
                        </div>
                        <div style={{ flex: 1 }}>
                          <h3 style={{
                            fontFamily: 'Space Grotesk',
                            fontWeight: 700,
                            fontSize: 16,
                            marginBottom: 8,
                            color: '#faf8fe',
                            lineHeight: 1.4,
                          }}>
                            {alert.message}
                          </h3>
                          <p style={{ fontSize: 13, color: '#abaab0', lineHeight: 1.6 }}>
                            Risk score {alert.risk_score}/10 — 
                            {alert.risk_score >= 8
                              ? ' Immediate action required. Autonomous rerouting recommended.'
                              : alert.risk_score >= 5
                              ? ' Human review recommended. Monitor closely.'
                              : ' Low impact. Monitoring in progress.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Bottom Bento */}
            <section style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: 24,
            }}>
              {/* Map */}
              <div style={{
                background: '#18191e',
                borderRadius: 16,
                border: '1px solid rgba(71,72,76,0.15)',
                padding: 24,
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 24,
                }}>
                  <h4 style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.15em',
                    color: '#abaab0',
                  }}>
                    Scanning Coverage Map
                  </h4>
                  <span style={{
                    fontSize: 10,
                    color: '#38f9b2',
                    background: 'rgba(56,249,178,0.1)',
                    padding: '2px 8px',
                    borderRadius: 4,
                  }}>
                    LIVE
                  </span>
                </div>
                <div style={{
                  borderRadius: 12,
                  background: '#0d0e12',
                  border: '1px solid rgba(71,72,76,0.1)',
                  height: 160,
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {[
                    { top: '30%', left: '20%', color: '#38f9b2', label: 'Chennai' },
                    { top: '25%', left: '65%', color: '#38f9b2', label: 'Shanghai' },
                    { top: '45%', left: '42%', color: '#feaa00', label: 'Mumbai' },
                    { top: '20%', left: '48%', color: '#38f9b2', label: 'Delhi' },
                    { top: '55%', left: '15%', color: '#ff716b', label: 'Dhaka' },
                  ].map((dot, i) => (
                    <div key={i} style={{
                      position: 'absolute',
                      top: dot.top,
                      left: dot.left,
                    }}>
                      <div className="pulse" style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: dot.color,
                        boxShadow: `0 0 8px ${dot.color}`,
                      }}/>
                      <span style={{
                        fontSize: 8,
                        color: dot.color,
                        marginTop: 2,
                        display: 'block',
                        whiteSpace: 'nowrap',
                        fontFamily: 'monospace',
                      }}>
                        {dot.label}
                      </span>
                    </div>
                  ))}
                  <p style={{ color: '#24252b', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Supply Chain Map
                  </p>
                </div>
              </div>

              {/* Agent Efficiency */}
              <div style={{
                background: '#18191e',
                borderRadius: 16,
                border: '1px solid rgba(71,72,76,0.15)',
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}>
                <div>
                  <h4 style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.15em',
                    color: '#abaab0',
                    marginBottom: 24,
                  }}>
                    Agent Efficiency
                  </h4>
                  {[
                    { label: 'Scan Speed', value: '0.4s/hub', pct: '90%' },
                    { label: 'Accuracy', value: '99.2%', pct: '99%' },
                  ].map(metric => (
                    <div key={metric.label} style={{ marginBottom: 24 }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        marginBottom: 8,
                      }}>
                        <span style={{ fontSize: 12, color: '#abaab0' }}>{metric.label}</span>
                        <span style={{
                          fontFamily: 'Space Grotesk',
                          fontSize: 20,
                          fontWeight: 700,
                          color: '#38f9b2',
                        }}>
                          {metric.value}
                        </span>
                      </div>
                      <div style={{
                        height: 4,
                        background: '#24252b',
                        borderRadius: 999,
                        overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%',
                          width: metric.pct,
                          background: '#38f9b2',
                          borderRadius: 999,
                        }}/>
                      </div>
                    </div>
                  ))}
                </div>
                <button style={{
                  width: '100%',
                  padding: 12,
                  marginTop: 16,
                  border: '1px solid rgba(71,72,76,0.3)',
                  borderRadius: 12,
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#faf8fe',
                  background: 'transparent',
                  cursor: 'pointer',
                }}>
                  View Agent Logs
                </button>
              </div>
            </section>
          </div>

          {/* Footer */}
          <footer style={{
            padding: '24px 32px',
            borderTop: '1px solid rgba(71,72,76,0.1)',
            background: '#121318',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              maxWidth: 960,
              margin: '0 auto',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 10,
                  fontFamily: 'monospace',
                  color: '#abaab0',
                }}>
                  <div className="pulse" style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#38f9b2',
                  }}/>
                  SYSTEM STATUS: NOMINAL
                </div>
                <div style={{
                  fontSize: 10,
                  fontFamily: 'monospace',
                  color: '#abaab0',
                }}>
                  ☁️ LAST SYNC: {lastScan || 'NEVER'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 32 }}>
                {['Neural Architecture', 'Compliance Protocol', 'API Keys'].map(link => (
                  <a key={link} href="#" style={{
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: 'rgba(171,170,176,0.5)',
                    textDecoration: 'none',
                  }}>
                    {link}
                  </a>
                ))}
              </div>
            </div>
          </footer>
        </main>
      </div>
    </>
  )
}