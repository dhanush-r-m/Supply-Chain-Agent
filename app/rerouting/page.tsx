'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface ReroutingAction {
  id: string
  disruption_id: string
  original_supplier_id: string
  alternative_supplier_id: string
  orders_affected: number
  cost_impact: number
  delay_days: number
  decision_reasoning: string
  executed_by: string
  executed_at: string
  original_supplier?: { name: string; location: string }
  alternative_supplier?: { name: string; location: string }
}

export default function ReroutingPage() {
  const [actions, setActions] = useState<ReroutingAction[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [activeRerouting, setActiveRerouting] = useState<any>(null)

  useEffect(() => {
    fetchActions()
  }, [])

  async function fetchActions() {
    setLoading(true)
    try {
      const res = await fetch('/api/rerouting')
      const data = await res.json()
      setActions(data.actions || [])
    } catch (err) {
      console.error('Failed to fetch rerouting actions:', err)
    } finally {
      setLoading(false)
    }
  }

  async function runReroutingAgent() {
    setRunning(true)
    setActiveRerouting({
      from: 'TechParts India',
      to: 'MetalWorks Pune',
      orders: 142,
      cost: '+$1,240',
      delay: '+2 days',
      reasoning: 'Closest alternative with sufficient capacity to meet Q3 quotas.',
    })
    await new Promise(r => setTimeout(r, 3000))
    setRunning(false)
    await fetchActions()
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0b1326; font-family: 'Inter', sans-serif; }
        .pulse { animation: pulse 2s infinite; }
        .spin { animation: spin 3s linear infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .sidebar-link { transition: all 0.2s ease; }
        .sidebar-link:hover { background: #131b2e; transform: translateX(4px); }
        .table-row { transition: background 0.15s ease; }
        .table-row:hover { background: #131b2e; }
        .run-btn { transition: all 0.2s ease; }
        .run-btn:hover { filter: brightness(1.1); }
        .run-btn:active { transform: scale(0.95); }
        .sim-btn { transition: all 0.2s ease; }
        .sim-btn:hover { background: rgba(173,198,255,0.05); border-color: #adc6ff; }
        .sim-btn:active { transform: scale(0.95); }
      `}</style>

      <div style={{ background: '#0b1326', color: '#dae2fd', minHeight: '100vh' }}>

        {/* Top Navbar */}
        <header style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: '#0b1326',
          borderBottom: '1px solid rgba(66,71,84,0.15)',
          height: 64,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            height: '100%',
            maxWidth: 1920,
            margin: '0 auto',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              <span style={{
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '-0.04em',
                color: '#adc6ff',
                textTransform: 'uppercase',
              }}>
                SupplyGuard AI
              </span>
              <nav style={{ display: 'flex', gap: 24 }}>
                {['Dashboard', 'Inventory', 'Logistics', 'Analytics'].map((item, i) => (
                  <a key={item} href="#" style={{
                    color: i === 2 ? '#adc6ff' : '#c2c6d6',
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: i === 2 ? 600 : 400,
                    borderBottom: i === 2 ? '2px solid #adc6ff' : 'none',
                    paddingBottom: i === 2 ? 4 : 0,
                  }}>
                    {item}
                  </a>
                ))}
              </nav>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button
                onClick={runReroutingAgent}
                disabled={running}
                className="run-btn"
                style={{
                  background: '#4d8eff',
                  color: '#002e6a',
                  border: 'none',
                  borderRadius: 6,
                  padding: '8px 16px',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: running ? 'not-allowed' : 'pointer',
                  opacity: running ? 0.6 : 1,
                }}
              >
                {running ? 'Running...' : 'Run Rerouting Agent'}
              </button>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #adc6ff, #4d8eff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 800,
                color: '#002e6a',
              }}>
                S
              </div>
            </div>
          </div>
        </header>

        <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)' }}>

          {/* Sidebar */}
          <aside style={{
            width: 256,
            background: '#0b1326',
            borderRight: '1px solid rgba(66,71,84,0.1)',
            position: 'fixed',
            top: 64,
            left: 0,
            height: 'calc(100vh - 64px)',
            zIndex: 40,
            display: 'flex',
            flexDirection: 'column',
            padding: '24px 16px',
          }}>
            <div style={{ marginBottom: 32, padding: '0 8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: '#adc6ff' }}>Pulse AI</span>
                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#4cd7f6',
                  boxShadow: '0 0 8px #4cd7f6',
                }}/>
              </div>
              <p style={{
                fontSize: 10,
                color: '#c2c6d6',
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
                fontWeight: 700,
              }}>
                Autonomous Mode: ON
              </p>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
              {[
                { label: 'Overview', icon: '🏠', href: '/', active: false },
                { label: 'Active Reroutes', icon: '🔄', href: '/rerouting', active: true },
                { label: 'Simulations', icon: '🧪', href: '#', active: false },
                { label: 'History', icon: '📜', href: '#', active: false },
                { label: 'Settings', icon: '⚙️', href: '#', active: false },
              ].map(item => (
                <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                  <div className="sidebar-link" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 6,
                    color: item.active ? '#adc6ff' : '#c2c6d6',
                    background: item.active ? '#171f33' : 'transparent',
                    borderLeft: item.active ? '4px solid #adc6ff' : '4px solid transparent',
                    fontWeight: item.active ? 600 : 400,
                    fontSize: 14,
                    cursor: 'pointer',
                  }}>
                    <span style={{ fontSize: 16 }}>{item.icon}</span>
                    {item.label}
                  </div>
                </Link>
              ))}
            </nav>

            <div style={{ borderTop: '1px solid rgba(66,71,84,0.15)', paddingTop: 24 }}>
              <button style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 6,
                border: '1px solid rgba(173,198,255,0.3)',
                color: '#adc6ff',
                background: 'transparent',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'center',
              }}>
                Run What-If Simulation
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main style={{ flex: 1, marginLeft: 256, padding: 32, maxWidth: 1600 }}>

            {/* Page Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: 40,
            }}>
              <div>
                <h1 style={{
                  fontSize: 28,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  marginBottom: 8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}>
                  <span style={{ fontSize: 32 }}>🔄</span>
                  Rerouting Agent
                </h1>
                <p style={{ color: '#c2c6d6', fontSize: 14 }}>
                  Autonomous order rerouting decisions powered by Pulse AI Engine
                </p>
              </div>
              <button
                onClick={runReroutingAgent}
                disabled={running}
                className="run-btn"
                style={{
                  background: 'linear-gradient(135deg, #adc6ff, #4d8eff)',
                  color: '#002e6a',
                  border: 'none',
                  borderRadius: 6,
                  padding: '12px 24px',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: running ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 0 15px rgba(173,198,255,0.2)',
                  opacity: running ? 0.6 : 1,
                }}
              >
                ⚡ {running ? 'Running Agent...' : 'Run Rerouting Agent'}
              </button>
            </div>

            {/* Active Rerouting Card */}
            {activeRerouting && (
              <section style={{
                marginBottom: 48,
                position: 'relative',
                borderRadius: 12,
                border: '1px solid rgba(173,198,255,0.2)',
                background: '#131b2e',
                padding: 4,
                boxShadow: '0 20px 60px rgba(173,198,255,0.05)',
              }}>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(135deg, rgba(173,198,255,0.05), transparent)',
                  borderRadius: 12,
                  pointerEvents: 'none',
                }}/>
                <div style={{
                  background: '#171f33',
                  borderRadius: 10,
                  padding: 32,
                  position: 'relative',
                  zIndex: 1,
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 32,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="pulse" style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: '#ffb4ab',
                      }}/>
                      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }}>
                        🚨 Active Rerouting in Progress
                      </h2>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '4px 12px',
                      background: 'rgba(3,181,211,0.15)',
                      borderRadius: 999,
                      border: '1px solid rgba(76,215,246,0.3)',
                    }}>
                      <span style={{ fontSize: 12 }}>✨</span>
                      <span style={{
                        fontSize: 10,
                        color: '#4cd7f6',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        letterSpacing: '0.15em',
                      }}>
                        Autonomous Active
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '7fr 5fr',
                    gap: 40,
                    alignItems: 'center',
                  }}>
                    {/* Flow Diagram */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      padding: '32px 24px',
                      background: 'rgba(6,14,32,0.5)',
                      borderRadius: 12,
                      border: '1px solid rgba(66,71,84,0.1)',
                    }}>
                      {/* From */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          background: 'rgba(147,0,10,0.2)',
                          border: '2px dashed #ffb4ab',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 28,
                          color: '#ffb4ab',
                        }}>
                          🏭
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 12, fontWeight: 700, color: '#ffb4ab' }}>
                            {activeRerouting.from}
                          </p>
                          <p style={{ fontSize: 10, color: '#c2c6d6', marginTop: 4 }}>
                            ❌ Bottleneck Detected
                          </p>
                        </div>
                      </div>

                      {/* Arrow */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: '100%',
                          height: 1,
                          background: 'linear-gradient(to right, rgba(255,180,171,0.3), #adc6ff, rgba(76,215,246,0.3))',
                          position: 'relative',
                        }}>
                          <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            background: '#171f33',
                            padding: '0 8px',
                            fontSize: 20,
                          }}
                            className="spin"
                          >
                            ⚙️
                          </div>
                        </div>
                        <p style={{
                          fontSize: 10,
                          fontWeight: 900,
                          color: '#adc6ff',
                          textTransform: 'uppercase',
                          letterSpacing: '-0.02em',
                          background: 'rgba(173,198,255,0.1)',
                          padding: '2px 8px',
                          borderRadius: 4,
                        }}>
                          Decision Agent Analyzing...
                        </p>
                      </div>

                      {/* To */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          background: 'rgba(3,181,211,0.15)',
                          border: '2px solid #4cd7f6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 28,
                          boxShadow: '0 0 15px rgba(76,215,246,0.2)',
                        }}>
                          🔧
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 12, fontWeight: 700, color: '#4cd7f6' }}>
                            {activeRerouting.to}
                          </p>
                          <p style={{ fontSize: 10, color: '#4cd7f6', marginTop: 4 }}>
                            ✅ Selected Alternative
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 16,
                    }}>
                      {[
                        { label: 'Scope', value: `${activeRerouting.orders} orders`, sub: 'Redirecting flow', color: '#adc6ff' },
                        { label: 'Financial Delta', value: activeRerouting.cost, sub: '+8% Marginal Cost', color: '#ffb4ab' },
                        { label: 'Timeline Shift', value: activeRerouting.delay, sub: 'Lead time adjustment', color: '#c2c6d6' },
                        { label: 'AI Reasoning', value: null, sub: activeRerouting.reasoning, color: '#dae2fd' },
                      ].map(stat => (
                        <div key={stat.label} style={{
                          background: '#222a3d',
                          padding: 16,
                          borderRadius: 8,
                          border: '1px solid rgba(66,71,84,0.15)',
                        }}>
                          <p style={{
                            fontSize: 10,
                            color: '#c2c6d6',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            fontWeight: 700,
                            marginBottom: 4,
                          }}>
                            {stat.label}
                          </p>
                          {stat.value && (
                            <p style={{ fontSize: 20, fontWeight: 700, color: stat.color, marginBottom: 4 }}>
                              {stat.value}
                            </p>
                          )}
                          <p style={{ fontSize: 11, color: stat.value ? '#c2c6d6' : stat.color, lineHeight: 1.4 }}>
                            {stat.sub}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Past Actions Table */}
            <section style={{
              background: '#171f33',
              borderRadius: 12,
              overflow: 'hidden',
              marginBottom: 48,
              border: '1px solid rgba(66,71,84,0.1)',
            }}>
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid rgba(66,71,84,0.15)',
                background: 'rgba(19,27,46,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <h3 style={{
                  fontSize: 12,
                  fontWeight: 900,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: '#c2c6d6',
                }}>
                  Past Rerouting Actions
                </h3>
                <span style={{ fontSize: 13, color: '#c2c6d6' }}>🔽 Filter Logs</span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'rgba(6,14,32,0.3)' }}>
                      {['Date', 'Original Source', 'Alternative Target', 'Orders', 'Cost Impact', 'Delay', 'Executed By'].map(col => (
                        <th key={col} style={{
                          padding: '16px 24px',
                          fontSize: 11,
                          fontWeight: 900,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#8c909f',
                          textAlign: 'left',
                        }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#c2c6d6' }}>
                          Loading...
                        </td>
                      </tr>
                    ) : actions.length === 0 ? (
                      <>
                        {/* Sample rows when no real data */}
                        {[
                          {
                            date: 'Mar 6',
                            from: 'GlobalChip Shanghai',
                            to: 'SiliconValley Parts',
                            orders: 28,
                            cost: '+$4,200',
                            costColor: '#ffb4ab',
                            delay: '+5 days',
                            by: '🤖 Autonomous',
                            byColor: '#adc6ff',
                            byBg: 'rgba(173,198,255,0.1)',
                          },
                          {
                            date: 'Feb 28',
                            from: 'TextilePro Bangladesh',
                            to: 'Local Textile Co',
                            orders: 150,
                            cost: '+$800',
                            costColor: '#c2c6d6',
                            delay: '+1 day',
                            by: '👤 Human',
                            byColor: '#c2c6d6',
                            byBg: 'rgba(66,71,84,0.2)',
                          },
                        ].map((row, i) => (
                          <tr key={i} className="table-row" style={{
                            borderTop: '1px solid rgba(66,71,84,0.08)',
                          }}>
                            <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 500 }}>{row.date}</td>
                            <td style={{ padding: '16px 24px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffb4ab' }}/>
                                <span style={{ fontSize: 14 }}>{row.from}</span>
                              </div>
                            </td>
                            <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 700, color: '#4cd7f6' }}>{row.to}</td>
                            <td style={{ padding: '16px 24px', fontSize: 14 }}>{row.orders}</td>
                            <td style={{ padding: '16px 24px', fontSize: 14, color: row.costColor }}>{row.cost}</td>
                            <td style={{ padding: '16px 24px', fontSize: 14 }}>{row.delay}</td>
                            <td style={{ padding: '16px 24px' }}>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '4px 10px',
                                borderRadius: 6,
                                background: row.byBg,
                                color: row.byColor,
                                fontSize: 11,
                                fontWeight: 700,
                              }}>
                                {row.by}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </>
                    ) : (
                      actions.map(action => (
                        <tr key={action.id} className="table-row" style={{
                          borderTop: '1px solid rgba(66,71,84,0.08)',
                        }}>
                          <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 500 }}>
                            {new Date(action.executed_at).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '16px 24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffb4ab' }}/>
                              <span style={{ fontSize: 14 }}>{action.original_supplier?.name || 'Unknown'}</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 700, color: '#4cd7f6' }}>
                            {action.alternative_supplier?.name || 'Unknown'}
                          </td>
                          <td style={{ padding: '16px 24px', fontSize: 14 }}>{action.orders_affected}</td>
                          <td style={{ padding: '16px 24px', fontSize: 14, color: '#ffb4ab' }}>
                            +${action.cost_impact}
                          </td>
                          <td style={{ padding: '16px 24px', fontSize: 14 }}>+{action.delay_days} days</td>
                          <td style={{ padding: '16px 24px' }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '4px 10px',
                              borderRadius: 6,
                              background: action.executed_by === 'autonomous'
                                ? 'rgba(173,198,255,0.1)'
                                : 'rgba(66,71,84,0.2)',
                              color: action.executed_by === 'autonomous' ? '#adc6ff' : '#c2c6d6',
                              fontSize: 11,
                              fontWeight: 700,
                            }}>
                              {action.executed_by === 'autonomous' ? '🤖 Autonomous' : '👤 Human'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Bottom CTA */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '32px 0 64px',
              gap: 24,
            }}>
              <div style={{
                width: 96,
                height: 1,
                background: 'linear-gradient(to right, transparent, #424754, transparent)',
              }}/>
              <button className="sim-btn" style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '16px 40px',
                borderRadius: 999,
                border: '1px solid rgba(173,198,255,0.4)',
                color: '#adc6ff',
                background: 'transparent',
                fontWeight: 700,
                fontSize: 16,
                cursor: 'pointer',
              }}>
                <span>🧪</span>
                Run What-If Simulation
              </button>
              <p style={{
                fontSize: 12,
                color: 'rgba(194,198,214,0.5)',
                maxWidth: 400,
                textAlign: 'center',
                lineHeight: 1.6,
              }}>
                Simulate supply chain disruptions to test rerouting logic resilience without affecting live operations.
              </p>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}