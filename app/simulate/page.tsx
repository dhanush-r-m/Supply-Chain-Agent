'use client'
import { useState } from 'react'
import Link from 'next/link'

interface SimResult {
  scenario: string
  supplier_name: string
  orders_at_risk: number
  best_alternative: string
  cost_impact: string
  delay_days: number
  risk_level: string
  recommendations: string[]
  full_analysis: string
}

const SAMPLE_SCENARIOS = [
  'What if TechParts India shuts down?',
  'What if TextilePro Bangladesh closes for 2 weeks?',
  'What if GlobalChip Shanghai has a port strike?',
  'What if our top Electronics supplier fails?',
  'What if Adani Ports closes due to weather?',
]

const RISK_COLORS: Record<string, string> = {
  LOW: '#00e6a1',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#930013',
}

export default function SimulatePage() {
  const [scenario, setScenario] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SimResult[]>([])
  const [error, setError] = useState('')

  async function runSim(s?: string) {
    const query = s || scenario
    if (!query.trim() || loading) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: query }),
      })
      const data = await res.json()

      if (data.error) {
        setError(data.error)
      } else {
        setResults(prev => [data.result, ...prev])
        setScenario('')
      }
    } catch {
      setError('Simulation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'Inter', sans-serif; }
        .sample-btn { transition: all 0.2s ease; }
        .sample-btn:hover { background: rgba(139,92,246,0.15) !important; border-color: #8b5cf6 !important; color: #e4e1e9 !important; }
        .run-btn { transition: all 0.2s ease; }
        .run-btn:hover { filter: brightness(1.1); }
        .run-btn:active { transform: scale(0.97); }
        .result-card { animation: fadeUp 0.4s ease; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#e4e1e9' }}>

        {/* Header */}
        <header style={{
          background: '#0e0e13',
          borderBottom: '1px solid rgba(42,41,47,0.3)',
          padding: '20px 40px',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <Link href="/dashboard" style={{ color: '#888', textDecoration: 'none', fontSize: 13, display: 'block', marginBottom: 8 }}>
            ← Back to Dashboard
          </Link>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{
                fontFamily: 'Space Grotesk', fontSize: 26, fontWeight: 700,
                color: '#8b5cf6', letterSpacing: '-0.02em',
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                🧪 Simulation Mode
              </h1>
              <p style={{ color: '#888', fontSize: 14, marginTop: 4 }}>
                Test what-if scenarios without affecting live operations
              </p>
            </div>
            <div style={{
              background: 'rgba(139,92,246,0.1)',
              border: '1px solid rgba(139,92,246,0.3)',
              borderRadius: 8, padding: '8px 16px',
              fontSize: 12, color: '#8b5cf6', fontWeight: 600,
            }}>
              🛡️ Sandbox Mode — No real data affected
            </div>
          </div>
        </header>

        <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>

          {/* Input */}
          <div style={{
            background: '#111118',
            border: '1px solid rgba(139,92,246,0.3)',
            borderRadius: 16, padding: 32, marginBottom: 32,
          }}>
            <h2 style={{
              fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700,
              marginBottom: 20, color: '#8b5cf6',
            }}>
              Run What-If Scenario
            </h2>

            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              <input
                value={scenario}
                onChange={e => setScenario(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && runSim()}
                placeholder="What if TechParts India shuts down for 2 weeks?"
                disabled={loading}
                style={{
                  flex: 1, background: '#0a0a0f',
                  border: '1px solid #333', borderRadius: 10,
                  padding: '14px 18px', color: '#e4e1e9',
                  fontSize: 14, outline: 'none',
                }}
              />
              <button
                onClick={() => runSim()}
                disabled={loading || !scenario.trim()}
                className="run-btn"
                style={{
                  padding: '14px 28px',
                  background: loading ? '#1f1f25' : '#8b5cf6',
                  color: loading ? '#555' : 'white',
                  border: 'none', borderRadius: 10,
                  fontWeight: 700, fontSize: 14,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'Space Grotesk',
                  whiteSpace: 'nowrap',
                }}
              >
                {loading ? '⏳ Simulating...' : '▶ Run Simulation'}
              </button>
            </div>

            {/* Sample scenarios */}
            <div>
              <p style={{ fontSize: 12, color: '#555', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Sample Scenarios
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {SAMPLE_SCENARIOS.map(s => (
                  <button
                    key={s}
                    className="sample-btn"
                    onClick={() => runSim(s)}
                    disabled={loading}
                    style={{
                      padding: '6px 14px',
                      background: 'transparent',
                      border: '1px solid #333',
                      borderRadius: 999,
                      color: '#888', fontSize: 12,
                      cursor: loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: 'rgba(147,0,10,0.1)',
              border: '1px solid rgba(255,180,171,0.3)',
              borderRadius: 8, padding: '12px 20px', marginBottom: 24,
              color: '#ffb4ab', fontSize: 14,
            }}>
              ❌ {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{
              background: '#111118',
              border: '1px solid rgba(139,92,246,0.2)',
              borderRadius: 16, padding: 40, textAlign: 'center',
              marginBottom: 32,
            }}>
              <p style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#8b5cf6' }}>
                🧪 Running Simulation...
              </p>
              <p style={{ color: '#888', fontSize: 14 }}>
                Agent is analyzing your scenario without touching live data
              </p>
            </div>
          )}

          {/* Results */}
          {results.map((result, i) => (
            <div key={i} className="result-card" style={{
              background: '#111118',
              border: `1px solid ${RISK_COLORS[result.risk_level] || '#333'}30`,
              borderLeft: `4px solid ${RISK_COLORS[result.risk_level] || '#8b5cf6'}`,
              borderRadius: 16, padding: 32, marginBottom: 24,
            }}>
              {/* Result Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div>
                  <p style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                    Scenario
                  </p>
                  <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700 }}>
                    {result.scenario}
                  </h3>
                </div>
                <span style={{
                  padding: '6px 16px',
                  background: `${RISK_COLORS[result.risk_level]}20`,
                  color: RISK_COLORS[result.risk_level],
                  borderRadius: 999, fontSize: 12, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                }}>
                  {result.risk_level} RISK
                </span>
              </div>

              {/* Stats Grid */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 16, marginBottom: 24,
              }}>
                {[
                  { label: 'Orders at Risk', value: result.orders_at_risk, color: '#ef4444' },
                  { label: 'Best Alternative', value: result.best_alternative, color: '#00e6a1' },
                  { label: 'Cost Impact', value: result.cost_impact, color: '#f59e0b' },
                  { label: 'Delay', value: `+${result.delay_days} days`, color: '#3b82f6' },
                ].map(stat => (
                  <div key={stat.label} style={{
                    background: '#0a0a0f', borderRadius: 10, padding: 16,
                    border: '1px solid #222',
                  }}>
                    <p style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                      {stat.label}
                    </p>
                    <p style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 16, color: stat.color }}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Full Analysis */}
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                  AI Analysis
                </p>
                <p style={{
                  fontSize: 14, lineHeight: 1.7, color: '#ccc',
                  background: '#0a0a0f', padding: 16, borderRadius: 8,
                  border: '1px solid #222',
                }}>
                  {result.full_analysis}
                </p>
              </div>

              {/* Recommendations */}
              {result.recommendations?.length > 0 && (
                <div>
                  <p style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                    Recommendations
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {result.recommendations.map((rec, j) => (
                      <div key={j} style={{
                        display: 'flex', alignItems: 'flex-start', gap: 10,
                        padding: '10px 14px', background: '#0a0a0f',
                        borderRadius: 8, border: '1px solid #222',
                      }}>
                        <span style={{ color: '#8b5cf6', marginTop: 1 }}>→</span>
                        <p style={{ fontSize: 13, color: '#ccc', lineHeight: 1.5 }}>{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Empty state */}
          {!loading && results.length === 0 && (
            <div style={{
              textAlign: 'center', padding: '60px 0', color: '#555',
            }}>
              <p style={{ fontSize: 48, marginBottom: 16 }}>🧪</p>
              <p style={{ fontFamily: 'Space Grotesk', fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#888' }}>
                No simulations yet
              </p>
              <p style={{ fontSize: 14 }}>
                Type a scenario above or click a sample to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}