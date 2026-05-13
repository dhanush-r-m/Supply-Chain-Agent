'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'
import {
  LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

interface Stats {
  suppliers: number
  orders: number
  disruptions: number
  alerts: number
}

interface Health {
  score: number
  status: string
  color: string
  metrics: {
    avg_reliability: string
    avg_risk: string
    active_disruptions: number
    rerouted_orders: number
    unread_alerts: number
  }
}

interface ChartData {
  disruptions_timeline: any[]
  orders_by_status: any[]
  suppliers_by_category: any[]
  rerouting_timeline: any[]
}

const STATUS_COLORS: Record<string, string> = {
  active: '#00e6a1',
  delayed: '#f59e0b',
  rerouted: '#3b82f6',
}

export default function Home() {
  const [stats, setStats] = useState<Stats>({ suppliers: 0, orders: 0, disruptions: 0, alerts: 0 })
  const [health, setHealth] = useState<Health | null>(null)
  const [charts, setCharts] = useState<ChartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [scanResult, setScanResult] = useState<any>(null)
  const [lastUpdate, setLastUpdate] = useState<string>('')

  useEffect(() => {
    fetchAll()
    // Real-time refresh every 30s
    const interval = setInterval(fetchAll, 30000)
    return () => clearInterval(interval)
  }, [])

  async function fetchAll() {
    try {
      const [statsRes, healthRes, chartsRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/health'),
        fetch('/api/charts'),
      ])
      const [statsData, healthData, chartsData] = await Promise.all([
        statsRes.json(),
        healthRes.json(),
        chartsRes.json(),
      ])
      setStats(statsData)
      setHealth(healthData)
      setCharts(chartsData)
      setLastUpdate(new Date().toLocaleTimeString())
    } catch (err) {
      console.error('Fetch failed:', err)
    } finally {
      setLoading(false)
    }
  }

  async function runFullScan() {
    setScanning(true)
    setScanResult(null)
    try {
      const res = await fetch('/api/scan', { method: 'POST' })
      const data = await res.json()
      setScanResult(data)
      await fetchAll()
    } catch (err) {
      console.error('Scan failed:', err)
    } finally {
      setScanning(false)
    }
  }

  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const navCards = [
    { title: '🔍 Monitor Agent', desc: 'Real-time disruption detection', href: '/monitor', color: '#00e6a1' },
    { title: '⚠️ Risk Scoring', desc: 'AI risk analysis per supplier', href: '/risk', color: '#f59e0b' },
    { title: '🔄 Rerouting', desc: 'Autonomous order rerouting', href: '/rerouting', color: '#3b82f6' },
    { title: '📦 Suppliers', desc: 'Manage supplier network', href: '/suppliers', color: '#8b5cf6' },
    { title: '📋 Orders', desc: 'Track all active orders', href: '/orders', color: '#ec4899' },
    { title: '🚨 Alerts', desc: `${stats.alerts} unread alerts`, href: '/alerts', color: '#ef4444' },
    { title: '🤖 Q&A Agent', desc: 'Ask about your supply chain', href: '/qa', color: '#00e6a1' },
    { title: '🧪 Simulation', desc: 'Test what-if scenarios safely', href: '/simulate', color: '#8b5cf6' },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'Inter', sans-serif; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .nav-card { transition: all 0.3s ease; }
        .nav-card:hover { background: rgba(255,255,255,0.03) !important; }
        .scan-btn { transition: all 0.2s ease; }
        .scan-btn:hover { filter: brightness(1.1); }
        .scan-btn:active { transform: scale(0.97); }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#e4e1e9' }}>

        {/* Navbar */}
        <nav style={{
          background: '#0e0e13',
          borderBottom: '1px solid rgba(42,41,47,0.3)',
          padding: '16px 40px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, zIndex: 50,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
            <span style={{
              fontSize: 20, fontWeight: 900,
              background: 'linear-gradient(to right, #77ffc2, #00e6a1)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em',
            }}>
              SupplyGuard AI
            </span>
            <div style={{ display: 'flex', gap: 24 }}>
              {['Dashboard', 'Logistics', 'Intelligence'].map((item, i) => (
                <a key={item} href="#" style={{
                  fontSize: 12, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                  textDecoration: 'none',
                  color: i === 0 ? '#77ffc2' : 'rgba(208,188,255,0.6)',
                  borderBottom: i === 0 ? '2px solid #77ffc2' : 'none',
                  paddingBottom: 4,
                }}>
                  {item}
                </a>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#1b1b20', border: '1px solid rgba(59,74,65,0.3)',
              borderRadius: 4, padding: '6px 12px',
            }}>
              <div className="pulse" style={{ width: 8, height: 8, borderRadius: '50%', background: '#00e6a1' }}/>
              <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#00e6a1' }}>
                System Active
              </span>
            </div>
            {lastUpdate && (
              <span style={{ fontSize: 11, color: '#555' }}>Updated {lastUpdate}</span>
            )}
            <button
              onClick={handleLogout}
              style={{
                background: 'transparent',
                border: '1px solid #333',
                borderRadius: 6,
                padding: '6px 14px',
                color: '#888',
                fontSize: 12,
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Sign Out
            </button>
          </div>
        </nav>

        <main style={{ padding: '40px', maxWidth: 1920, margin: '0 auto' }}>

          {/* Health Score + Scan Button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              {health && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  background: '#111118', border: `1px solid ${health.color}30`,
                  borderRadius: 12, padding: '16px 24px',
                }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: '50%',
                    border: `4px solid ${health.color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#0a0a0f',
                  }}>
                    <span style={{ fontWeight: 900, fontSize: 20, color: health.color }}>
                      {health.score}
                    </span>
                  </div>
                  <div>
                    <p style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
                      Supply Chain Health
                    </p>
                    <p style={{ fontWeight: 800, fontSize: 18, color: health.color }}>
                      {health.status}
                    </p>
                    <p style={{ fontSize: 11, color: '#555', marginTop: 2 }}>
                      Reliability: {health.metrics.avg_reliability}/10 • Risk: {health.metrics.avg_risk}/10
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={runFullScan}
              disabled={scanning}
              className="scan-btn"
              style={{
                background: scanning ? '#1f1f25' : 'linear-gradient(135deg, #00e6a1, #00a372)',
                color: scanning ? '#555' : '#000',
                border: 'none', borderRadius: 8,
                padding: '14px 32px',
                fontWeight: 700, fontSize: 14,
                cursor: scanning ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {scanning ? '⏳ Scanning...' : '⚡ Run Full Autonomous Scan'}
            </button>
          </div>

          {/* Scan Result Banner */}
          {scanResult && (
            <div style={{
              background: '#0a1a0a', border: '1px solid #00e6a1',
              borderRadius: 8, padding: '14px 24px', marginBottom: 32,
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <span>✅</span>
              <p style={{ fontSize: 14, color: '#00e6a1', fontWeight: 500 }}>
                Scan complete — {scanResult.disruptions || 0} disruptions found •
                Steps: {scanResult.steps || 0}
                {scanResult.error && ` • Error: ${scanResult.error}`}
              </p>
            </div>
          )}

          {/* Alert Banner */}
          {stats.disruptions > 0 && (
            <div style={{
              background: '#1a0a0a', borderLeft: '4px solid #ef4444',
              borderRadius: 4, padding: '16px 24px', marginBottom: 32,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>🚨</span>
                <p style={{ color: '#ef4444', fontWeight: 600 }}>
                  {stats.disruptions} active disruption(s) — Agent analyzing and mitigating
                </p>
              </div>
              <Link href="/alerts" style={{ color: '#ef4444', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
                View Alerts →
              </Link>
            </div>
          )}

          {/* Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
            {[
              { label: 'Active Suppliers', value: loading ? '...' : stats.suppliers, color: '#00e6a1', pct: '85%' },
              { label: 'Active Orders', value: loading ? '...' : stats.orders, color: '#3b82f6', pct: '62%' },
              { label: 'Active Disruptions', value: loading ? '...' : stats.disruptions, color: '#f59e0b', pct: `${Math.min((stats.disruptions || 0) * 10, 100)}%` },
              { label: 'Unread Alerts', value: loading ? '...' : stats.alerts, color: '#ef4444', pct: `${Math.min((stats.alerts || 0) * 8, 100)}%` },
            ].map(card => (
              <div key={card.label} style={{
                background: '#111118', border: '1px solid #222',
                borderRadius: 12, padding: 24,
              }}>
                <p style={{ color: '#888', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {card.label}
                </p>
                <p style={{ fontSize: 36, fontWeight: 900, color: card.color, marginBottom: 12 }}>
                  {card.value}
                </p>
                <div style={{ height: 4, background: '#1f1f25', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: card.pct, background: card.color, borderRadius: 999, transition: 'width 1s ease' }}/>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          {charts && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 32 }}>

              {/* Disruptions Timeline */}
              <div style={{ background: '#111118', border: '1px solid #222', borderRadius: 12, padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Disruption Timeline
                </h3>
                {charts.disruptions_timeline.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={charts.disruptions_timeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                      <XAxis dataKey="date" stroke="#555" fontSize={11} />
                      <YAxis stroke="#555" fontSize={11} />
                      <Tooltip
                        contentStyle={{ background: '#1f1f25', border: '1px solid #333', borderRadius: 8 }}
                        labelStyle={{ color: '#e4e1e9' }}
                      />
                      <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} name="Disruptions" />
                      <Line type="monotone" dataKey="avgSeverity" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} name="Avg Severity" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
                    No disruption data yet — run a scan first
                  </div>
                )}
              </div>

              {/* Orders by Status Pie */}
              <div style={{ background: '#111118', border: '1px solid #222', borderRadius: 12, padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Orders by Status
                </h3>
                {charts.orders_by_status.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={charts.orders_by_status}
                        cx="50%" cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                        labelLine={false}
                      >
                        {charts.orders_by_status.map((entry, i) => (
                          <Cell key={i} fill={STATUS_COLORS[entry.name] || '#8b5cf6'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1f1f25', border: '1px solid #333', borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
                    No order data yet
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Suppliers by Category Chart */}
          {charts && charts.suppliers_by_category.length > 0 && (
            <div style={{ background: '#111118', border: '1px solid #222', borderRadius: 12, padding: 24, marginBottom: 32 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Supplier Reliability by Category
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts.suppliers_by_category}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="category" stroke="#555" fontSize={11} />
                  <YAxis domain={[0, 10]} stroke="#555" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1f1f25', border: '1px solid #333', borderRadius: 8 }} />
                  <Bar dataKey="avgReliability" fill="#00e6a1" radius={[4, 4, 0, 0]} name="Avg Reliability" />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Count" />
                  <Legend wrapperStyle={{ color: '#888', fontSize: 12 }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Nav Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
            {navCards.map(card => (
              <Link key={card.title} href={card.href} style={{ textDecoration: 'none' }}>
                <div className="nav-card" style={{
                  background: '#111118', border: '1px solid transparent',
                  borderRadius: 12, padding: 24, cursor: 'pointer',
                }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = `${card.color}80`)}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'transparent')}
                >
                  <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{card.title}</h3>
                  <p style={{ color: '#888', fontSize: 13 }}>{card.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', color: '#333', fontSize: 12, paddingTop: 16, borderTop: '1px solid #111' }}>
            SupplyGuard AI • Powered by Gemini AI + LangGraph • {new Date().getFullYear()}
          </div>
        </main>
      </div>
    </>
  )
}