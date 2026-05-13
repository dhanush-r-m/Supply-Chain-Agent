'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
interface Disruption {
  id: string
  supplier_id: string
  type: string
  severity: number
  description: string
  status: string
  detected_at: string
  source_url?: string
  suppliers?: {
    name: string
    location: string
    reliability_score: number
  }
}

export default function RiskPage() {
  const [disruptions, setDisruptions] = useState<Disruption[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzed, setAnalyzed] = useState(false)
  const [selected, setSelected] = useState<Disruption | null>(null)
  const [alternatives, setAlternatives] = useState<any[]>([])
  const [loadingAlts, setLoadingAlts] = useState(false)

  useEffect(() => { fetchDisruptions() }, [])

  async function fetchDisruptions() {
    setLoading(true)
    try {
      const res = await fetch('/api/disruptions')
      const data = await res.json()
      setDisruptions(data.disruptions || [])
    } catch (err) {
      console.error('Failed to fetch disruptions:', err)
    } finally {
      setLoading(false)
    }
  }

  async function analyzeAllRisks() {
    setAnalyzing(true)
    try {
      const res = await fetch('/api/risk', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        await fetchDisruptions()
        setAnalyzed(true)
      }
    } catch (err) {
      console.error('Risk analysis failed:', err)
    } finally {
      setAnalyzing(false)
    }
  }
  const [discovering, setDiscovering] = useState(false)

async function runDiscovery() {
  setDiscovering(true)
  try {
    const res = await fetch('/api/suppliers/discover', { method: 'POST' })
    const data = await res.json()
    console.log('Discovery result:', data)
    alert(`Found alternatives for ${data.processed} disruptions!`)
  } catch (err) {
    console.error('Discovery failed:', err)
  } finally {
    setDiscovering(false)
  }
}

  async function fetchAlternatives(supplierId: string) {
    setLoadingAlts(true)
    try {
      const res = await fetch(`/api/suppliers/alternatives?supplier_id=${supplierId}`)
      const data = await res.json()
      setAlternatives(data.alternatives || [])
    } catch (err) {
      console.error('Failed to fetch alternatives:', err)
    } finally {
      setLoadingAlts(false)
    }
  }

  const getRiskColor = (s: number) => s >= 8 ? '#930013' : s >= 5 ? '#f59e0b' : '#b7c8e1'
  const getRiskLabel = (s: number) => s >= 8 ? 'CRITICAL' : s >= 5 ? 'ELEVATED' : 'OPTIMAL'
  const getActionLabel = (s: number) => s >= 8 ? 'AUTONOMOUS ACTION' : s >= 5 ? 'HUMAN REVIEW' : 'MONITORING'
  const getActionBg = (s: number) => s >= 8 ? '#930013' : s >= 5 ? '#f59e0b' : '#b7c8e1'
  const getActionTextColor = (s: number) => s >= 8 ? '#ffdad6' : s >= 5 ? '#472a00' : '#213145'
  const getGlowStyle = (s: number) => s >= 8 ? '0 0 20px -5px rgba(255,147,140,0.2)' : s >= 5 ? '0 0 20px -5px rgba(245,158,11,0.2)' : '0 0 20px -5px rgba(183,200,225,0.2)'
  const getIcon = (type: string, desc: string) => {
    if (desc?.toLowerCase().includes('cyclone')) return '🌀'
    if (type === 'weather' && desc?.toLowerCase().includes('rain')) return '🌧️'
    if (type === 'weather') return '⛈️'
    if (desc?.toLowerCase().includes('port') || desc?.toLowerCase().includes('congestion')) return '⏱️'
    if (type === 'news') return '📰'
    return '⚠️'
  }

  const high = disruptions.filter(d => d.severity >= 8).length
  const medium = disruptions.filter(d => d.severity >= 5 && d.severity < 8).length
  const low = disruptions.filter(d => d.severity < 5).length

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #131318; font-family: 'Inter', sans-serif; overflow-x: hidden; }
        .ping { animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite; }
        @keyframes ping { 0%{transform:scale(1);opacity:1} 75%,100%{transform:scale(2);opacity:0} }
        .risk-card { transition: background 0.2s ease; }
        .risk-card:hover { background: #24252b !important; }
        .sidebar-link { transition: all 0.2s ease; }
        .sidebar-link:hover { background: #1f1f25; opacity: 1 !important; }
        .analyze-btn { transition: all 0.2s ease; }
        .analyze-btn:active { transform: scale(0.95); }
        .action-btn { transition: all 0.2s ease; }
        .action-btn:hover { opacity: 0.85; }
      `}</style>

      <div style={{ display: 'flex', minHeight: '100vh', background: '#131318', color: '#e4e1e9' }}>
        <div style={{ position: 'fixed', inset: 0, zIndex: -1, opacity: 0.03, background: 'radial-gradient(ellipse at 30% 50%, #f59e0b22 0%, transparent 60%), radial-gradient(ellipse at 70% 20%, #93001322 0%, transparent 50%)', pointerEvents: 'none' }}/>

        {/* Sidebar */}
        <aside style={{ width: 256, background: '#1b1b20', display: 'flex', flexDirection: 'column', paddingTop: 80, position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 40 }}>
          <div style={{ padding: '0 32px 48px' }}>
            <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 900, color: '#f59e0b', fontSize: 18, letterSpacing: '0.1em', textTransform: 'uppercase' }}>SupplyGuard AI</h1>
            <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.5, fontFamily: 'Space Grotesk', marginTop: 4 }}>Autonomous Logistics</p>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Dashboard', icon: '🏠', href: '/', active: false },
              { label: 'Monitor Agent', icon: '🔍', href: '/monitor', active: false },
              { label: 'Risk Matrix', icon: '⚠️', href: '/risk', active: true },
              { label: 'Suppliers', icon: '📦', href: '/suppliers', active: false },
              { label: 'Orders', icon: '📋', href: '/orders', active: false },
              { label: 'Settings', icon: '⚙️', href: '#', active: false },
            ].map(item => (
              <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                <div className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', paddingLeft: item.active ? 12 : 16, color: item.active ? '#f59e0b' : '#e4e1e9', opacity: item.active ? 1 : 0.5, background: item.active ? '#1f1f25' : 'transparent', borderLeft: item.active ? '2px solid #f59e0b' : '2px solid transparent', cursor: 'pointer', fontFamily: 'Space Grotesk', fontWeight: item.active ? 700 : 500, fontSize: 14, transform: item.active ? 'translateX(4px)' : 'none' }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  {item.label}
                </div>
              </Link>
            ))}
          </nav>
          <div style={{ marginTop: 'auto', padding: 24, marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1f1f25', padding: 12 }}>
              <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #f59e0b, #930013)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: '#fff', fontFamily: 'Space Grotesk' }}>S</div>
              <div>
                <p style={{ fontSize: 12, fontFamily: 'Space Grotesk', fontWeight: 700 }}>OP_ADMIN</p>
                <p style={{ fontSize: 10, opacity: 0.4, textTransform: 'uppercase' }}>System Admin</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main style={{ marginLeft: 256, flex: 1, minHeight: '100vh', paddingBottom: 80 }}>
          <header style={{ position: 'fixed', top: 0, right: 0, left: 256, zIndex: 50, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px', height: 64, background: '#131318', borderBottom: '1px solid rgba(83,68,52,0.2)' }}>
            <Link href="/dashboard" style={{ color: 'rgba(228,225,233,0.7)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontFamily: 'Space Grotesk', textDecoration: 'none' }}>← Back to Dashboard</Link>
            <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <span style={{ fontSize: 20 }}>⚠️</span>
                <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 20, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>Risk Scoring Agent</h2>
              </div>
              <p style={{ fontSize: 10, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: 2 }}>AI-powered risk analysis for every supplier</p>
            </div>
            <button onClick={analyzeAllRisks} disabled={analyzing} className="analyze-btn" style={{ background: analyzing ? '#1f1f25' : 'linear-gradient(135deg, #ffc174, #f59e0b)', color: analyzing ? '#abaab0' : '#472a00', border: 'none', padding: '8px 24px', fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: analyzing ? 'not-allowed' : 'pointer' }}>
              {analyzing ? 'Analyzing...' : 'Analyze All Risks'}
            </button>
          </header>

          <section style={{ marginTop: 96, padding: '0 40px' }}>
            {analyzed && (
              <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', padding: '12px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
                <span>✅</span>
                <p style={{ fontSize: 14, color: '#f59e0b', fontWeight: 500 }}>Risk analysis complete — {disruptions.length} disruptions scored</p>
              </div>
            )}

            {/* Summary Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 48 }}>
              {[
                { label: 'High Risk (8-10)', value: high, color: '#930013', icon: '🔴', border: '#930013' },
                { label: 'Medium Risk (5-7)', value: medium, color: '#f59e0b', icon: '🟡', border: '#f59e0b' },
                { label: 'Low Risk (1-4)', value: low, color: '#b7c8e1', icon: '🟢', border: '#b7c8e1' },
              ].map(card => (
                <div key={card.label} style={{ background: '#1b1b20', borderLeft: `2px solid ${card.border}`, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div>
                    <p style={{ fontSize: 10, fontFamily: 'Space Grotesk', color: card.color, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 4 }}>{card.label}</p>
                    <h3 style={{ fontSize: 28, fontFamily: 'Space Grotesk', fontWeight: 700, color: card.color }}>{loading ? '...' : `${card.value} suppliers`}</h3>
                  </div>
                  <div style={{ background: `${card.color}15`, padding: 12, fontSize: 28 }}>{card.icon}</div>
                </div>
              ))}
            </div>

            {/* Risk Cards */}
            {loading ? (
              <p style={{ color: '#abaab0', textAlign: 'center', padding: 48 }}>Loading disruptions...</p>
            ) : disruptions.length === 0 ? (
              <div style={{ background: '#1f1f25', padding: 48, textAlign: 'center', borderLeft: '2px solid #b7c8e1' }}>
                <p style={{ fontSize: 32, marginBottom: 12 }}>✅</p>
                <p style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No Active Disruptions</p>
                <p style={{ color: '#abaab0', fontSize: 14 }}>All suppliers are operating normally.</p>
                <Link href="/monitor" style={{ display: 'inline-block', marginTop: 24, padding: '12px 32px', background: 'linear-gradient(135deg, #ffc174, #f59e0b)', color: '#472a00', fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}>Run Monitor Agent →</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {disruptions.map(disruption => (
                  <div key={disruption.id} className="risk-card" style={{ background: '#1f1f25', borderLeft: `4px solid ${getRiskColor(disruption.severity)}`, display: 'flex', alignItems: 'stretch', boxShadow: getGlowStyle(disruption.severity) }}>
                    {/* Score Column */}
                    <div style={{ width: 128, background: `${getRiskColor(disruption.severity)}08`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(83,68,52,0.15)', padding: 24, flexShrink: 0 }}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {disruption.severity >= 8 && <div className="ping" style={{ position: 'absolute', width: 80, height: 80, borderRadius: '50%', border: `2px solid ${getRiskColor(disruption.severity)}30` }}/>}
                        <div style={{ width: 64, height: 64, borderRadius: '50%', border: `4px solid ${getRiskColor(disruption.severity)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#131318' }}>
                          <span style={{ fontFamily: 'Space Grotesk', fontSize: 24, fontWeight: 900, color: getRiskColor(disruption.severity) }}>{disruption.severity}</span>
                        </div>
                      </div>
                      <span style={{ marginTop: 16, fontSize: 10, fontFamily: 'Space Grotesk', fontWeight: 700, color: getRiskColor(disruption.severity), textTransform: 'uppercase', letterSpacing: '-0.02em' }}>{getRiskLabel(disruption.severity)}</span>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, padding: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                            <h4 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '-0.02em' }}>{disruption.suppliers?.name || 'Unknown Supplier'}</h4>
                            <span style={{ background: getActionBg(disruption.severity), color: getActionTextColor(disruption.severity), fontSize: 10, fontFamily: 'Space Grotesk', fontWeight: 900, padding: '2px 8px' }}>{getActionLabel(disruption.severity)}</span>
                          </div>
                          <p style={{ fontSize: 12, opacity: 0.5 }}>📍 {disruption.suppliers?.location || 'Unknown Location'}</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', background: `${getRiskColor(disruption.severity)}10`, borderLeft: `2px solid ${getRiskColor(disruption.severity)}` }}>
                          <span style={{ fontSize: 18 }}>{getIcon(disruption.type, disruption.description)}</span>
                          <span style={{ fontSize: 13, fontFamily: 'Space Grotesk', color: getRiskColor(disruption.severity), fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{disruption.description.slice(0, 120)}...</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                          {[
                            { label: 'Type', value: disruption.type.toUpperCase() },
                            { label: 'Reliability', value: `${disruption.suppliers?.reliability_score || '?'}/10` },
                            { label: 'Detected', value: new Date(disruption.detected_at).toLocaleDateString() },
                          ].map(stat => (
                            <div key={stat.label} style={{ fontSize: 11 }}>
                              <span style={{ opacity: 0.4, textTransform: 'uppercase', marginRight: 4 }}>{stat.label}:</span>
                              <span style={{ fontWeight: 700, color: getRiskColor(disruption.severity) }}>{stat.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <button
                        className="action-btn"
                        onClick={() => {
                          setSelected(disruption)
                          fetchAlternatives(disruption.supplier_id)
                        }}
                        style={{ background: disruption.severity >= 8 ? '#930013' : disruption.severity >= 5 ? '#f59e0b' : 'transparent', border: disruption.severity < 5 ? '1px solid rgba(83,68,52,0.4)' : 'none', color: disruption.severity >= 5 ? getActionTextColor(disruption.severity) : '#e4e1e9', padding: '16px 32px', fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}
                      >
                        {disruption.severity >= 8 ? 'Trigger Rerouting →' : disruption.severity >= 5 ? 'Review Options →' : 'View Details'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        {/* HUD */}
        <div style={{ position: 'fixed', bottom: 0, right: 0, padding: 32, display: 'flex', gap: 24, pointerEvents: 'none', opacity: 0.3 }}>
          <div style={{ fontSize: 10, fontFamily: 'Space Grotesk', textTransform: 'uppercase', lineHeight: 1.6 }}>
            <span style={{ display: 'block' }}>Latency: 14ms</span>
            <span style={{ display: 'block' }}>Stream: ACTIVE</span>
          </div>
          <div style={{ fontSize: 10, fontFamily: 'Space Grotesk', textTransform: 'uppercase', lineHeight: 1.6 }}>
            <span style={{ display: 'block' }}>Auth: AES-256</span>
            <span style={{ display: 'block', color: '#f59e0b' }}>Status: SECURE</span>
          </div>
        </div>

        {/* Modal */}
        {selected && (
          <div onClick={() => setSelected(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: '#1f1f25', borderRadius: 16, padding: 40, maxWidth: 640, width: '100%', border: `1px solid ${getRiskColor(selected.severity)}40`, boxShadow: `0 0 40px ${getRiskColor(selected.severity)}20` }}>

              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
                <div>
                  <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>{selected.suppliers?.name}</h2>
                  <p style={{ color: '#abaab0', fontSize: 14 }}>📍 {selected.suppliers?.location}</p>
                </div>
                <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: '#abaab0', fontSize: 24, cursor: 'pointer' }}>✕</button>
              </div>

              {/* Risk Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, padding: 16, background: `${getRiskColor(selected.severity)}10`, borderRadius: 12, border: `1px solid ${getRiskColor(selected.severity)}30` }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', border: `3px solid ${getRiskColor(selected.severity)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 900, color: getRiskColor(selected.severity) }}>{selected.severity}</span>
                </div>
                <div>
                  <p style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: getRiskColor(selected.severity), fontSize: 14, textTransform: 'uppercase', marginBottom: 4 }}>
                    {getRiskLabel(selected.severity)} RISK — {getActionLabel(selected.severity)}
                  </p>
                  <p style={{ fontSize: 13, color: '#abaab0' }}>
                    Type: {selected.type.toUpperCase()} • Detected: {new Date(selected.detected_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* AI Reasoning */}
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#abaab0', marginBottom: 12 }}>AI Risk Analysis</h3>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: '#e4e1e9', background: '#131318', padding: 16, borderRadius: 8 }}>{selected.description}</p>
              </div>
              <button
  onClick={runDiscovery}
  disabled={discovering}
  style={{
    background: discovering ? '#1f1f25' : 'transparent',
    color: discovering ? '#abaab0' : '#00e6a1',
    border: '1px solid #00e6a1',
    padding: '8px 24px',
    fontFamily: 'Space Grotesk',
    fontWeight: 700,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    cursor: discovering ? 'not-allowed' : 'pointer',
    marginRight: 12,
  }}
>
  {discovering ? 'Searching...' : '🔎 Find Alternatives'}
</button>
              {/* Alternatives */}
              <div style={{ marginBottom: 24 }}>
                <h3 style={{
                  fontFamily: 'Space Grotesk',
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: '#abaab0',
                  marginBottom: 12,
                }}>
                  Alternative Suppliers
                </h3>
                {loadingAlts ? (
                  <p style={{ color: '#abaab0', fontSize: 13 }}>Finding alternatives...</p>
                ) : alternatives.length === 0 ? (
                  <p style={{ color: '#abaab0', fontSize: 13 }}>
                    No alternatives found in same category
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {alternatives.slice(0, 3).map((alt, i) => (
                      <div key={alt.id} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#131318',
                        borderRadius: 8,
                        border: i === 0
                          ? '1px solid rgba(0,230,161,0.3)'
                          : '1px solid rgba(83,68,52,0.2)',
                      }}>
                        <div>
                          <p style={{
                            fontFamily: 'Space Grotesk',
                            fontWeight: 700,
                            fontSize: 13,
                            marginBottom: 2,
                            color: i === 0 ? '#00e6a1' : '#e4e1e9',
                          }}>
                            {i === 0 && '⭐ '}{alt.name}
                          </p>
                          <p style={{ fontSize: 11, color: '#abaab0' }}>
                            📍 {alt.location} • Reliability: {alt.reliability_score}/10
                          </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#e4e1e9' }}>
                            ${alt.cost_per_unit}/unit
                          </p>
                          <p style={{ fontSize: 11, color: '#abaab0' }}>
                            Cap: {alt.capacity?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Source */}
              {selected.source_url && (
                <div style={{ marginBottom: 32 }}>
                  <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#abaab0', marginBottom: 8 }}>Source</h3>
                  <a href={selected.source_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: getRiskColor(selected.severity), textDecoration: 'none', wordBreak: 'break-all' }}>🔗 {selected.source_url}</a>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12 }}>
                {selected.severity >= 5 && (
                  <button style={{ flex: 1, padding: '14px 24px', background: getRiskColor(selected.severity), color: selected.severity >= 8 ? '#ffdad6' : '#472a00', border: 'none', borderRadius: 8, fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer' }}>
                    {selected.severity >= 8 ? '🔄 Trigger Rerouting' : '👀 Mark as Reviewed'}
                  </button>
                )}
                <button onClick={() => setSelected(null)} style={{ flex: 1, padding: '14px 24px', background: 'transparent', color: '#abaab0', border: '1px solid rgba(83,68,52,0.4)', borderRadius: 8, fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer' }}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}