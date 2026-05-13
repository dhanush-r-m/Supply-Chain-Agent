'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Alert {
  id: string
  disruption_id: string
  risk_score: number
  message: string
  status: string
  created_at: string
}

type TabType = 'all' | 'unread' | 'critical' | 'resolved'

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabType>('all')

  useEffect(() => { fetchAlerts() }, [])

  async function fetchAlerts() {
    setLoading(true)
    try {
      const res = await fetch('/api/alerts')
      const data = await res.json()
      setAlerts(data.alerts || [])
    } catch (err) {
      console.error('Failed to fetch alerts:', err)
    } finally {
      setLoading(false)
    }
  }

  async function markAllRead() {
    try {
      await fetch('/api/alerts/mark-read', { method: 'POST' })
      await fetchAlerts()
    } catch (err) {
      console.error('Failed to mark all read:', err)
    }
  }

  async function markRead(id: string) {
    try {
      await fetch(`/api/alerts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'read' }),
      })
      await fetchAlerts()
    } catch (err) {
      console.error('Failed to mark read:', err)
    }
  }

  const getAlertLevel = (score: number) => {
    if (score >= 8) return { label: '🔴 CRITICAL', color: '#ff5451', bg: 'rgba(147,0,10,0.2)', border: '#ff5451' }
    if (score >= 5) return { label: '🟡 WARNING', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: '#f59e0b' }
    return { label: '🔵 INFO', color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: '#60a5fa' }
  }

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins} mins ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`
    return 'Yesterday'
  }

  const filtered = alerts.filter(a => {
    if (activeTab === 'all') return true
    if (activeTab === 'unread') return a.status === 'unread'
    if (activeTab === 'critical') return a.risk_score >= 8
    if (activeTab === 'resolved') return a.status === 'read'
    return true
  })

  const total = alerts.length
  const unread = alerts.filter(a => a.status === 'unread').length
  const critical = alerts.filter(a => a.risk_score >= 8).length

  const tabs: { key: TabType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'unread', label: `Unread (${unread})` },
    { key: 'critical', label: 'Critical' },
    { key: 'resolved', label: 'Resolved' },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0b1326; font-family: 'Inter', sans-serif; }
        @keyframes pulse-critical {
          0%,100% { opacity:1; border-color:rgba(255,84,81,0.8); box-shadow:0 0 0 0 rgba(255,84,81,0.4); }
          50% { opacity:0.85; border-color:rgba(255,84,81,0.3); box-shadow:0 0 15px 2px rgba(255,84,81,0.2); }
        }
        @keyframes ping { 0%{transform:scale(1);opacity:1} 75%,100%{transform:scale(2);opacity:0} }
        .pulse-critical { animation: pulse-critical 2s ease infinite; }
        .ping { animation: ping 1.5s ease infinite; }
        .sidebar-link { transition: all 0.2s ease; }
        .sidebar-link:hover { background: rgba(255,255,255,0.04); color: #dae2fd; }
        .alert-card { transition: all 0.2s ease; }
        .alert-card:hover { background: #1e2740 !important; }
        .tab-btn { transition: all 0.15s ease; }
        .tab-btn:hover { color: #dae2fd; }
        .mark-btn { transition: all 0.2s ease; }
        .mark-btn:hover { transform: scale(1.03); }
      `}</style>

      <div style={{ background: '#0b1326', color: '#dae2fd', minHeight: '100vh' }}>

        {/* Top Nav */}
        <header style={{
          position: 'fixed', top: 0, width: '100%', zIndex: 50,
          background: 'rgba(11,19,38,0.7)',
          backdropFilter: 'blur(20px)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '0 32px', height: 80,
          borderBottom: '1px solid rgba(218,226,253,0.06)',
          fontFamily: 'Space Grotesk',
        }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
            OBSIDIAN_SENTINEL
          </div>
          <nav style={{ display: 'flex', gap: 8 }}>
            {['Dashboard', 'Alerts', 'Supply Chain', 'Inventory', 'AI Insights'].map((item, i) => (
              <a key={item} href={i === 0 ? '/' : '#'} style={{
                color: i === 1 ? '#f87171' : '#64748b',
                textDecoration: 'none', fontSize: 13, fontWeight: 500,
                padding: '4px 12px',
                borderBottom: i === 1 ? '2px solid #ef4444' : 'none',
                paddingBottom: i === 1 ? 8 : 4,
              }}>
                {item}
              </a>
            ))}
          </nav>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#060e20',
            border: '1px solid rgba(91,64,62,0.2)',
            borderRadius: 8, padding: '6px 12px',
          }}>
            <span style={{ color: '#64748b', fontSize: 16 }}>🔍</span>
            <input placeholder="Search logs..." style={{
              background: 'transparent', border: 'none', outline: 'none',
              color: '#dae2fd', fontSize: 13, width: 160,
            }}/>
          </div>
        </header>

        {/* Sidebar */}
        <aside style={{
          position: 'fixed', left: 0, top: 0,
          height: '100vh', width: 256,
          background: '#060e20',
          borderRight: '1px solid rgba(30,39,64,0.5)',
          display: 'flex', flexDirection: 'column',
          paddingTop: 96, zIndex: 40,
        }}>
          {/* Profile */}
          <div style={{ padding: '0 24px 32px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12,
              background: 'rgba(255,255,255,0.04)',
              borderRadius: 12, padding: 12,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                background: 'linear-gradient(135deg, #ff5451, #930013)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 800, color: '#fff',
                fontFamily: 'Space Grotesk',
              }}>S</div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Grotesk' }}>
                  SENTINEL_NODE_01
                </p>
                <p style={{ fontSize: 10, color: '#4edea3' }}>AI Monitoring Active</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[
              { label: 'Dashboard', icon: '🏠', href: '/' },
              { label: 'Alerts', icon: '🚨', href: '/alerts', active: true },
              { label: 'Supply Chain', icon: '🔗', href: '#' },
              { label: 'Risk Matrix', icon: '⚠️', href: '/risk' },
              { label: 'AI Insights', icon: '🤖', href: '/qa' },
              { label: 'Reports', icon: '📊', href: '#' },
            ].map(item => (
              <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                <div className="sidebar-link" style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px',
                  background: item.active ? 'rgba(255,84,81,0.08)' : 'transparent',
                  color: item.active ? '#f87171' : '#64748b',
                  borderRight: item.active ? '4px solid #ef4444' : '4px solid transparent',
                  fontSize: 12, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.1em',
                  cursor: 'pointer',
                }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  {item.label}
                </div>
              </Link>
            ))}
          </nav>

          {/* Deploy Button */}
          <div style={{ padding: '16px 16px 8px' }}>
            <button style={{
              width: '100%',
              background: 'linear-gradient(135deg, #ffb3ad, #ff5451)',
              color: '#410004',
              border: 'none', borderRadius: 8,
              padding: '12px', fontFamily: 'Space Grotesk',
              fontWeight: 700, fontSize: 11,
              textTransform: 'uppercase', letterSpacing: '0.1em',
              cursor: 'pointer',
            }}>
              Deploy Response
            </button>
          </div>

          <div style={{ padding: '8px 16px 24px', borderTop: '1px solid rgba(91,64,62,0.15)', marginTop: 8 }}>
            {['Settings', 'Support'].map(item => (
              <div key={item} className="sidebar-link" style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 16px', color: '#64748b',
                fontSize: 11, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.1em',
                cursor: 'pointer', borderRadius: 6,
              }}>
                {item === 'Settings' ? '⚙️' : '❓'} {item}
              </div>
            ))}
          </div>
        </aside>

        {/* Main */}
        <main style={{ paddingLeft: 256, paddingTop: 80, minHeight: '100vh' }}>
          <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 32px' }}>

            {/* Live indicator + Header */}
            <div style={{ marginBottom: 48 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
                <div style={{ position: 'relative', width: 8, height: 8 }}>
                  <div className="ping" style={{
                    position: 'absolute', inset: 0,
                    borderRadius: '50%', background: '#4edea3', opacity: 0.75,
                  }}/>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4edea3' }}/>
                </div>
                <span style={{
                  color: '#4edea3', fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.2em',
                  fontFamily: 'Space Grotesk',
                }}>
                  Live — updating in real-time
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
                <div>
                  <h1 style={{
                    fontFamily: 'Space Grotesk',
                    fontSize: 44, fontWeight: 700,
                    letterSpacing: '-0.02em',
                    marginBottom: 8,
                    display: 'flex', alignItems: 'center', gap: 16,
                  }}>
                    🚨 Alerts Center
                  </h1>
                  <p style={{ color: '#e4beba', fontSize: 14 }}>
                    Real-time supply chain anomaly detection and autonomous risk mitigation.
                  </p>
                </div>
                <button
                  onClick={markAllRead}
                  style={{
                    padding: '10px 20px',
                    background: '#222a3d',
                    border: 'none', borderRadius: 8,
                    color: '#dae2fd', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                    whiteSpace: 'nowrap',
                  }}
                >
                  ✓ Mark All Read
                </button>
              </div>
            </div>

            {/* Stats Bento */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 48 }}>
              {[
                { label: 'Total Alerts', value: loading ? '...' : String(total).padStart(2, '0'), color: '#dae2fd', border: 'rgba(255,179,173,0.2)', pulse: false },
                { label: 'Unread', value: loading ? '...' : String(unread).padStart(2, '0'), color: '#ffb3ad', border: '#93000a', pulse: false },
                { label: 'Critical (8+)', value: loading ? '...' : String(critical).padStart(2, '0'), color: '#ffb3ad', border: 'transparent', pulse: true },
              ].map(card => (
                <div key={card.label} className={card.pulse ? 'pulse-critical' : ''} style={{
                  background: '#171f33',
                  borderRadius: 12,
                  padding: 24,
                  borderLeft: `2px solid ${card.border}`,
                  border: card.pulse ? `2px solid transparent` : undefined,
                }}>
                  <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#e4beba', marginBottom: 8 }}>
                    {card.label}
                  </p>
                  <div style={{
                    fontFamily: 'Space Grotesk', fontSize: 32, fontWeight: 700,
                    color: card.color,
                    display: 'flex', alignItems: 'center', gap: 12,
                  }}>
                    {card.value}
                    {card.pulse && <span style={{ fontSize: 20, animation: 'pulse-critical 2s ease infinite' }}>⚠️</span>}
                  </div>
                </div>
              ))}
            </div>

            {/* Filter Tabs */}
            <div style={{
              display: 'flex', gap: 8, marginBottom: 32,
              borderBottom: '1px solid rgba(91,64,62,0.15)',
              paddingBottom: 16, overflowX: 'auto',
            }}>
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  className="tab-btn"
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '6px 16px',
                    background: activeTab === tab.key ? '#31394d' : 'transparent',
                    color: activeTab === tab.key ? '#dae2fd' : '#64748b',
                    border: 'none', borderRadius: 999,
                    fontSize: 11, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.1em',
                    cursor: 'pointer', whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Alert Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {loading ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: 48 }}>Loading alerts...</p>
              ) : filtered.length === 0 ? (
                <div style={{
                  background: '#171f33', borderRadius: 12,
                  padding: 48, textAlign: 'center',
                }}>
                  <p style={{ fontSize: 32, marginBottom: 12 }}>✅</p>
                  <p style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                    No {activeTab} alerts
                  </p>
                  <p style={{ color: '#64748b', fontSize: 14 }}>
                    Supply chain is operating normally.
                  </p>
                </div>
              ) : (
                filtered.map(alert => {
                  const level = getAlertLevel(alert.risk_score)
                  const isCritical = alert.risk_score >= 8
                  const isResolved = alert.status === 'read'

                  return (
                    <article
                      key={alert.id}
                      className={isCritical && !isResolved ? 'pulse-critical' : 'alert-card'}
                      style={{
                        background: '#171f33',
                        border: isCritical && !isResolved
                          ? `2px solid ${level.border}40`
                          : `0 0 0 0 transparent`,
                        borderLeft: `6px solid ${isResolved ? '#334155' : level.border}`,
                        position: 'relative',
                        overflow: 'hidden',
                        opacity: isResolved ? 0.6 : 1,
                        filter: isResolved ? 'grayscale(0.5)' : 'none',
                        transition: 'all 0.4s ease',
                      }}
                    >
                      <div style={{ padding: 32 }}>
                        {/* Alert Header */}
                        <div style={{
                          display: 'flex', flexWrap: 'wrap',
                          justifyContent: 'space-between', alignItems: 'center',
                          gap: 16, marginBottom: 16,
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{
                              background: level.bg,
                              color: level.color,
                              padding: '4px 12px', borderRadius: 999,
                              fontSize: 10, fontWeight: 900,
                              textTransform: 'uppercase', letterSpacing: '0.05em',
                              display: 'flex', alignItems: 'center', gap: 6,
                            }}>
                              {isCritical && !isResolved && (
                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: level.color, display: 'inline-block', animation: 'ping 1.5s ease infinite' }}/>
                              )}
                              {isResolved ? '✅ RESOLVED' : level.label}
                            </span>
                            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#e4beba' }}>
                              {timeAgo(alert.created_at)}
                            </span>
                          </div>
                          <div style={{
                            background: '#2d3449',
                            padding: '4px 12px', borderRadius: 4,
                            fontSize: 11, fontWeight: 700,
                          }}>
                            RISK SCORE: <span style={{ color: level.color, marginLeft: 4 }}>{alert.risk_score}/10</span>
                          </div>
                        </div>

                        {/* Alert Title */}
                        <h3 style={{
                          fontFamily: 'Space Grotesk',
                          fontSize: isCritical ? 22 : 18,
                          fontWeight: 700,
                          marginBottom: 12,
                          textDecoration: isResolved ? 'line-through' : 'none',
                          opacity: isResolved ? 0.7 : 1,
                        }}>
                          {alert.message}
                        </h3>

                        {/* Alert Body */}
                        <p style={{ color: '#e4beba', fontSize: 14, lineHeight: 1.7, marginBottom: isCritical ? 24 : 0, maxWidth: 640 }}>
                          {alert.risk_score >= 8
                            ? 'Critical disruption detected. Autonomous rerouting has been initiated. Monitor dashboard for real-time updates.'
                            : alert.risk_score >= 5
                            ? 'Elevated risk detected. Human review recommended before taking action.'
                            : 'Low impact event. System is monitoring the situation automatically.'}
                        </p>

                        {/* Action Buttons — only for unread */}
                        {!isResolved && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24 }}>
                            <Link href="/risk" style={{ textDecoration: 'none' }}>
                              <button className="mark-btn" style={{
                                background: `linear-gradient(135deg, ${level.color}, ${level.border})`,
                                color: isCritical ? '#410004' : '#472a00',
                                border: 'none', borderRadius: 4,
                                padding: '10px 24px',
                                fontFamily: 'Space Grotesk',
                                fontSize: 11, fontWeight: 700,
                                textTransform: 'uppercase', letterSpacing: '0.1em',
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', gap: 8,
                              }}>
                                View Details →
                              </button>
                            </Link>
                            <button
                              onClick={() => markRead(alert.id)}
                              style={{
                                background: 'transparent', border: 'none',
                                color: '#e4beba', fontSize: 11, fontWeight: 700,
                                textTransform: 'uppercase', letterSpacing: '0.1em',
                                cursor: 'pointer', padding: '10px 16px',
                              }}
                            >
                              Mark as Read
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <footer style={{
              marginTop: 96, paddingTop: 48,
              borderTop: '1px solid rgba(91,64,62,0.15)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              flexWrap: 'wrap', gap: 16,
              fontSize: 10, color: 'rgba(228,190,186,0.4)',
              fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em',
            }}>
              <div>© 2026 OBSIDIAN_SENTINEL — Tactical Intelligence</div>
              <div style={{ display: 'flex', gap: 24 }}>
                {['Privacy Protocol', 'System Health: 99.98%', 'Node: SIN-012'].map(item => (
                  <a key={item} href="#" style={{ color: 'rgba(228,190,186,0.4)', textDecoration: 'none' }}>
                    {item}
                  </a>
                ))}
              </div>
            </footer>
          </div>
        </main>
      </div>
    </>
  )
}