'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'

export default function LandingPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  const handleDemo = () => router.push(user ? '/' : '/login')
  const handleSignIn = () => router.push(user ? '/' : '/login')
  const handleSignUp = () => router.push(user ? '/' : '/signup')
  const handleGitHub = () => window.open('https://github.com', '_blank')

  const agents = [
    { num: '01', name: 'Monitor Agent', desc: 'Scans NewsAPI + OpenWeather every 15 mins across all supplier locations globally.', color: '#6366f1' },
    { num: '02', name: 'Risk Scoring Agent', desc: 'Gemini AI scores every disruption 1-10 with full reasoning and context.', color: '#ec4899' },
    { num: '03', name: 'Supplier Discovery Agent', desc: 'Finds best alternatives ranked by reliability, cost and proximity.', color: '#22d3ee' },
    { num: '04', name: 'Decision Agent', desc: 'Autonomous vs human routing based on configurable risk threshold logic.', color: '#6366f1' },
    { num: '05', name: 'Execution Agent', desc: 'Reroutes orders, updates delivery routes and recalculates dates.', color: '#ec4899' },
    { num: '06', name: 'Notification Agent', desc: 'Sends email + SMS alerts to ops team and affected customers.', color: '#22d3ee' },
    { num: '07', name: 'Memory Agent', desc: 'Stores disruption patterns in Pinecone. Gets smarter every scan.', color: '#6366f1' },
  ]

  const techStack = [
    { name: 'Next.js 16', desc: 'Production SSR', icon: '▲', color: '#6366f1' },
    { name: 'LangGraph', desc: 'Multi-Agent State', icon: '🕸', color: '#ec4899' },
    { name: 'Gemini AI', desc: 'Large Context AI', icon: '✨', color: '#22d3ee' },
    { name: 'Supabase', desc: 'Postgres + Auth', icon: '⚡', color: '#6366f1' },
    { name: 'Pinecone', desc: 'Vector Memory', icon: '🧠', color: '#ec4899' },
    { name: 'Vercel', desc: 'Edge Deployment', icon: '☁️', color: '#22d3ee' },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
          background-color: #060912;
          background-image:
            radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%),
            radial-gradient(at 50% 0%, hsla(225,39%,30%,0.15) 0, transparent 50%),
            radial-gradient(at 100% 0%, hsla(339,49%,30%,0.1) 0, transparent 50%);
          color: #e4e1ed;
          font-family: 'Inter', sans-serif;
          overflow-x: hidden;
        }
        .glass { background: rgba(15,23,42,0.6); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.1); }
        .text-gradient { background-clip: text; -webkit-background-clip: text; color: transparent; background-image: linear-gradient(to right, #6366f1, #ec4899, #22d3ee); }
        .btn-primary { background: linear-gradient(to right, #6366f1, #ec4899); color: white; border: none; cursor: pointer; font-weight: 700; transition: all 0.3s ease; }
        .btn-primary:hover { box-shadow: 0 0 30px rgba(99,102,241,0.4); transform: translateY(-1px); }
        .btn-ghost { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12); color: white; cursor: pointer; font-weight: 700; transition: all 0.2s ease; }
        .btn-ghost:hover { background: rgba(255,255,255,0.08); }
        .hover-lift { transition: all 0.3s ease; }
        .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .pulse-glow { animation: pulseGlow 2s infinite ease-in-out; }
        @keyframes pulseGlow { 0%,100%{opacity:0.5;transform:scale(1)} 50%{opacity:1;transform:scale(1.2)} }
        .float { animation: float 6s ease-in-out infinite; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        .mesh-1 { position:fixed; width:600px; height:600px; background:radial-gradient(circle,rgba(99,102,241,0.15) 0%,transparent 70%); top:-200px; left:-200px; z-index:-1; pointer-events:none; }
        .mesh-2 { position:fixed; width:800px; height:800px; background:radial-gradient(circle,rgba(236,72,153,0.1) 0%,transparent 70%); bottom:-300px; right:-200px; z-index:-1; pointer-events:none; }
        nav a { transition: color 0.2s ease; }
        .agent-line { position:absolute; left:50%; top:0; bottom:0; width:1px; background:linear-gradient(to bottom,#6366f1,#ec4899,#22d3ee); transform:translateX(-50%); }
        .tech-card { transition: all 0.2s ease; }
        .tech-card:hover { transform: translateY(-4px); }
        .gradient-border { padding: 1px; background: linear-gradient(to right, #6366f1, #ec4899, #22d3ee); border-radius: 24px; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .spin-slow { animation: spin 3s linear infinite; }
      `}</style>

      <div className="mesh-1"/>
      <div className="mesh-2"/>

      {/* NAVBAR */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(15,23,42,0.6)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.36)',
      }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 80, padding: '0 32px' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24, color: '#6366f1' }}>🔗</span>
            <span style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Space Grotesk', letterSpacing: '-0.02em' }} className="text-gradient">
              SupplyGuard AI
            </span>
          </div>

          {/* Nav Links */}
          <nav style={{ display: 'flex', gap: 32, alignItems: 'center', fontFamily: 'Space Grotesk' }}>
            {['Features', 'Architecture', 'Tech Stack', 'Demo'].map((item, i) => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} style={{
                color: i === 0 ? '#818cf8' : '#94a3b8',
                textDecoration: 'none', fontSize: 14, fontWeight: 500,
                borderBottom: i === 0 ? '2px solid #6366f1' : 'none',
                paddingBottom: i === 0 ? 4 : 0,
              }}>
                {item}
              </a>
            ))}
          </nav>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={handleSignIn} className="btn-ghost" style={{ padding: '8px 20px', borderRadius: 10, fontSize: 14 }}>
              {user ? 'Dashboard' : 'Sign In'}
            </button>
            <button onClick={handleSignUp} className="btn-primary" style={{ padding: '8px 20px', borderRadius: 10, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              {user ? 'Go to Dashboard' : 'Get Started'} →
            </button>
          </div>
        </div>
      </header>

      <main>

        {/* HERO */}
        <section style={{ padding: '96px 32px 128px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ maxWidth: 1440, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>

            {/* Left */}
            <div style={{ zIndex: 10 }}>
              {/* Badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '6px 16px', borderRadius: 999,
                background: 'rgba(99,102,241,0.1)',
                border: '1px solid rgba(99,102,241,0.3)',
                marginBottom: 32,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', animation: 'pulseGlow 2s infinite' }}/>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#a5b4fc' }}>
                  ✦ Built with Gemini AI + LangGraph
                </span>
              </div>

              {/* Headline */}
              <h1 style={{ fontFamily: 'Space Grotesk', marginBottom: 24, lineHeight: 1.1 }}>
                <span style={{ fontSize: 72, fontWeight: 700, color: '#818cf8', display: 'block', letterSpacing: '-0.04em' }}>Autonomous</span>
                <span style={{ fontSize: 72, fontWeight: 700, color: 'white', display: 'block', letterSpacing: '-0.04em' }}>Supply Chain</span>
                <span style={{ fontSize: 72, fontWeight: 700, display: 'block', letterSpacing: '-0.04em' }} className="text-gradient">Intelligence</span>
              </h1>

              <p style={{ fontSize: 18, lineHeight: 1.6, color: '#94a3b8', maxWidth: 480, marginBottom: 40 }}>
                7 AI agents working in harmony. Real-time disruption detection.
                Autonomous decision making. Built in 15 days.
              </p>

              {/* CTAs */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 48, flexWrap: 'wrap' }}>
                <button onClick={handleDemo} className="btn-primary" style={{ padding: '16px 40px', borderRadius: 12, fontSize: 17 }}>
                  Explore Live Demo
                </button>
                <button onClick={handleGitHub} className="btn-ghost" style={{ padding: '16px 40px', borderRadius: 12, fontSize: 17 }}>
                  View Architecture →
                </button>
              </div>

              {/* Tech Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {['Next.js 16', 'LangGraph', 'Gemini AI', 'Supabase', 'Pinecone', 'Recharts'].map(tech => (
                  <span key={tech} style={{
                    padding: '4px 14px', borderRadius: 999,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: 12, color: '#94a3b8',
                  }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — Dashboard Card */}
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', top: -80, left: -80,
                width: 320, height: 320,
                background: 'rgba(99,102,241,0.15)',
                filter: 'blur(100px)', borderRadius: '50%',
              }}/>
              <div className="glass float" style={{ borderRadius: 20, padding: 24, position: 'relative', zIndex: 10, boxShadow: '0 0 60px rgba(99,102,241,0.15)' }}>
                {/* Card Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="pulse-glow" style={{ width: 10, height: 10, borderRadius: '50%', background: '#4ade80' }}/>
                    <span style={{ fontFamily: 'Space Grotesk', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      SupplyGuard AI • Live Monitor
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: '#475569' }}>Live</span>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
                  {[
                    { label: 'Active Agents', value: '07', color: 'white' },
                    { label: 'Open Risks', value: '03', color: '#f472b6' },
                    { label: 'Latency', value: '142ms', color: '#22d3ee' },
                  ].map(s => (
                    <div key={s.label} style={{ padding: 16, borderRadius: 12, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontSize: 10, color: '#475569', display: 'block', marginBottom: 4 }}>{s.label}</span>
                      <span style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</span>
                    </div>
                  ))}
                </div>

                {/* Alerts */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                  {[
                    { label: 'Suez Canal Blockage', impact: 'High', score: '9/10', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' },
                    { label: 'Singapore Port Congestion', impact: 'Medium', score: '6/10', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
                    { label: 'Panama Canal Transit', impact: 'Low', score: '2/10', color: '#4ade80', bg: 'rgba(74,222,128,0.1)', border: 'rgba(74,222,128,0.2)' },
                  ].map(alert => (
                    <div key={alert.label} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '12px 16px', borderRadius: 10,
                      background: alert.bg, border: `1px solid ${alert.border}`,
                    }}>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: 'white', marginBottom: 2 }}>{alert.label}</p>
                        <p style={{ fontSize: 10, color: '#64748b' }}>Impact: {alert.impact}</p>
                      </div>
                      <span style={{ fontSize: 16, fontWeight: 700, color: alert.color }}>{alert.score}</span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div style={{
                  textAlign: 'center', padding: '10px', borderRadius: 10,
                  background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.15)',
                }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#22d3ee', letterSpacing: '0.05em' }}>
                    ⚡ 2 orders autonomously rerouted
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS BAR */}
        <section style={{ background: 'linear-gradient(to right, #6366f1, #ec4899, #22d3ee)', position: 'relative', height: 128 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}/>
          <div style={{ maxWidth: 1440, margin: '0 auto', height: '100%', padding: '0 32px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', position: 'relative', zIndex: 1 }}>
            {[
              { value: '7', label: 'AI Agents' },
              { value: '15', label: 'Days to Build' },
              { value: '99.2%', label: 'Uptime' },
              { value: '<15min', label: 'Detection Speed' },
            ].map((stat, i) => (
              <div key={stat.label} style={{ display: 'flex', alignItems: 'center', gap: i < 3 ? 0 : 0 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, fontWeight: 700, color: 'white', fontFamily: 'Space Grotesk' }}>{stat.value}</div>
                  <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.7)' }}>{stat.label}</div>
                </div>
                {i < 3 && <div style={{ width: 1, height: 48, background: 'rgba(255,255,255,0.2)', margin: '0 40px' }}/>}
              </div>
            ))}
          </div>
        </section>

        {/* AGENT ARCHITECTURE */}
        <section id="architecture" style={{ padding: '128px 32px' }}>
          <div style={{ maxWidth: 1440, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 96 }}>
              <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 48, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 16 }}>
                7 Agents. One Pipeline.
              </h2>
              <p style={{ color: '#94a3b8', maxWidth: 480, margin: '0 auto', fontSize: 16 }}>
                Each agent is a specialist. Together they're unstoppable.
              </p>
            </div>

            <div style={{ maxWidth: 680, margin: '0 auto', position: 'relative' }}>
              <div className="agent-line"/>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                {agents.map((agent, i) => (
                  <div key={agent.num} className="hover-lift" style={{ display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
                    <div className="glass" style={{ borderRadius: 16, padding: 24, width: '100%', maxWidth: 480, textAlign: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: agent.color, display: 'block', marginBottom: 6, fontFamily: 'Space Grotesk' }}>
                        {agent.num}
                      </span>
                      <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 8 }}>
                        {agent.name}
                      </h3>
                      <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>{agent.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES BENTO */}
        <section id="features" style={{ padding: '128px 32px', background: 'rgba(0,0,0,0.2)' }}>
          <div style={{ maxWidth: 1440, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 48, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 12 }}>
                Everything working together
              </h2>
              <p style={{ color: '#94a3b8' }}>Real systems. Real data. Real decisions.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'auto auto', gap: 24 }}>
              {/* Large card */}
              <div className="glass hover-lift" style={{ gridColumn: 'span 2', borderRadius: 24, padding: 32, overflow: 'hidden' }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>🌍</div>
                <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Real-Time Global Monitoring</h3>
                <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                  Scans NewsAPI + OpenWeather across all supplier locations every 15 minutes.
                </p>
                <div style={{ background: 'rgba(0,0,0,0.4)', borderRadius: 12, padding: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                  {['⚡ NewsAPI scanning 12 locations...', '🌦 Weather check: Chennai — Clear', '📰 Disruption found: Bangladesh port'].map((item, i) => (
                    <div key={i} style={{ fontSize: 12, color: i === 2 ? '#f472b6' : '#64748b', padding: '4px 0', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tall card */}
              <div className="glass hover-lift" style={{ gridColumn: 'span 1', gridRow: 'span 2', borderRadius: 24, padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 36, marginBottom: 16 }}>⚠️</div>
                  <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, marginBottom: 12 }}>AI Risk Analysis</h3>
                  <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6 }}>
                    Automated evaluation of disruption severity using Gemini AI.
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 0' }}>
                  <div style={{ position: 'relative', width: 140, height: 140 }}>
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: '50%',
                      border: '4px solid rgba(236,72,153,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <div className="spin-slow" style={{
                        position: 'absolute', inset: 0, borderRadius: '50%',
                        border: '4px solid transparent',
                        borderTopColor: '#ec4899',
                      }}/>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 40, fontWeight: 700, color: 'white' }}>9.4</div>
                        <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#ec4899', fontWeight: 700 }}>Critical</div>
                      </div>
                    </div>
                  </div>
                  <div style={{
                    marginTop: 16, background: 'rgba(236,72,153,0.15)',
                    color: '#f472b6', padding: '4px 16px', borderRadius: 999,
                    fontSize: 11, fontWeight: 700, border: '1px solid rgba(236,72,153,0.3)',
                  }}>
                    Action Required
                  </div>
                </div>
              </div>

              {/* Smart Rerouting */}
              <div className="glass hover-lift" style={{ borderRadius: 24, padding: 32 }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>🔄</div>
                <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Smart Rerouting</h3>
                <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6 }}>
                  Dynamic path optimization before disruptions impact delivery.
                </p>
              </div>

              {/* Simulation */}
              <div className="glass hover-lift" style={{ borderRadius: 24, padding: 32, background: 'rgba(0,0,0,0.4)' }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>🧪</div>
                <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700, marginBottom: 12, color: 'white' }}>Simulation Mode</h3>
                <div style={{ fontFamily: 'monospace', fontSize: 11, color: 'rgba(74,222,128,0.7)', lineHeight: 1.8 }}>
                  {['> running stress-test...', '> modeling disruption...', '> reroute success: 98%', '> cost_delta: -$14k'].map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>

              {/* Q&A Intelligence */}
              <div className="glass hover-lift" style={{ gridColumn: 'span 2', borderRadius: 24, padding: 32 }}>
                <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 36, marginBottom: 16 }}>🤖</div>
                    <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Natural Intelligence</h3>
                    <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 16, lineHeight: 1.6 }}>
                      Chat with your supply chain in plain English.
                    </p>
                    <div style={{ padding: 12, background: 'rgba(255,255,255,0.04)', borderRadius: 10, fontSize: 13, fontStyle: 'italic', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.06)' }}>
                      "Which supplier is most at risk right now?"
                    </div>
                    <div style={{ marginTop: 8, padding: 12, background: 'rgba(99,102,241,0.1)', borderRadius: 10, fontSize: 13, color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
                      TextilePro Bangladesh — Risk 7/10 due to geopolitical disruption...
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TECH STACK */}
        <section id="tech-stack" style={{ padding: '128px 32px' }}>
          <div style={{ maxWidth: 1440, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 48, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 12 }}>
                The Next-Gen Stack
              </h2>
              <p style={{ color: '#94a3b8' }}>Engineered with the most advanced tools in the AI ecosystem.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, maxWidth: 900, margin: '0 auto' }}>
              {techStack.map(tech => (
                <div key={tech.name} className="glass tech-card" style={{ padding: 32, borderRadius: 20, textAlign: 'center' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = `${tech.color}80`)}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
                >
                  <div style={{
                    width: 48, height: 48, background: 'rgba(255,255,255,0.04)',
                    borderRadius: 12, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', margin: '0 auto 16px', fontSize: 24,
                  }}>
                    {tech.icon}
                  </div>
                  <h4 style={{ fontWeight: 700, color: 'white', marginBottom: 4, fontFamily: 'Space Grotesk' }}>{tech.name}</h4>
                  <p style={{ fontSize: 12, color: '#64748b' }}>{tech.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* DEMO PROMO */}
        <section id="demo" style={{ padding: '128px 32px' }}>
          <div style={{ maxWidth: 1440, margin: '0 auto' }}>
            <div className="gradient-border">
              <div style={{ background: '#0f172a', borderRadius: 22, padding: '80px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, right: 0, width: 500, height: 500, background: 'rgba(99,102,241,0.08)', filter: 'blur(120px)', borderRadius: '50%', pointerEvents: 'none' }}/>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center', position: 'relative', zIndex: 1 }}>
                  <div>
                    <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 32 }}>
                      Ready to see it in action?
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 48 }}>
                      {[
                        { icon: '🔵', color: '#6366f1', text: 'Live multi-agent coordination visualizer' },
                        { icon: '🩷', color: '#ec4899', text: 'Real-time simulation of global disruptions' },
                        { icon: '🩵', color: '#22d3ee', text: 'Full GitHub source code transparency' },
                      ].map(item => (
                        <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <span style={{
                            background: `${item.color}15`, padding: 4, borderRadius: 6,
                            fontSize: 16, width: 32, height: 32,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>✓</span>
                          <span style={{ fontSize: 16, color: '#cbd5e1' }}>{item.text}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      <button onClick={handleDemo} className="btn-primary" style={{ padding: '16px 32px', borderRadius: 12, fontSize: 16 }}>
                        Launch Live Demo
                      </button>
                      <button onClick={handleGitHub} className="btn-ghost" style={{ padding: '16px 32px', borderRadius: 12, fontSize: 16 }}>
                        View GitHub
                      </button>
                    </div>
                  </div>

                  {/* Right side visual */}
                  <div style={{
                    background: 'rgba(99,102,241,0.05)',
                    borderRadius: 16, padding: 24,
                    border: '1px solid rgba(99,102,241,0.2)',
                  }}>
                    <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#94a3b8', lineHeight: 2 }}>
                      {[
                        { text: '🔍 Monitor Node', color: '#22d3ee' },
                        { text: '⚠️ Risk Node', color: '#f59e0b' },
                        { text: '📦 Supplier Node', color: '#8b5cf6' },
                        { text: '🎯 Decision Node', color: '#ec4899' },
                        { text: '⚡ Execution Node', color: '#f97316' },
                        { text: '📧 Notification Node', color: '#4ade80' },
                        { text: '🧠 Memory Node', color: '#22d3ee' },
                      ].map((item, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0' }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.color }}/>
                          <span style={{ color: item.color }}>{item.text}</span>
                          <span style={{ marginLeft: 'auto', fontSize: 10, color: '#22d3ee' }}>✓ Active</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section style={{ padding: '128px 32px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(99,102,241,0.08), transparent)', pointerEvents: 'none' }}/>
          <div style={{ maxWidth: 1440, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 48, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Autonomous AI that actually works.
            </h2>
            <p style={{ color: '#94a3b8', maxWidth: 480, margin: '0 auto 48px', fontSize: 18, lineHeight: 1.6 }}>
              Not a demo. Not a prototype. A fully functional autonomous system built end-to-end in 15 days.
            </p>
            <button
              onClick={handleSignUp}
              className="btn-primary"
              style={{ padding: '20px 48px', borderRadius: 16, fontSize: 20, display: 'inline-block' }}
            >
              {user ? 'Go to Dashboard →' : 'Get Started Free →'}
            </button>
            {!user && (
              <p style={{ color: '#475569', fontSize: 13, marginTop: 16 }}>
                Free account • No credit card required
              </p>
            )}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer style={{ background: '#060912', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '48px 32px' }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 20 }}>🔗</span>
              <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 20 }} className="text-gradient">SupplyGuard AI</span>
            </div>
            <p style={{ color: '#475569', fontSize: 13 }}>
              Autonomous Logistics Intelligence. Built with Next.js + Gemini + LangGraph.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 32 }}>
            {['Privacy', 'Terms', 'Documentation', 'API Status'].map(link => (
              <a key={link} href="#" style={{ color: '#475569', textDecoration: 'none', fontSize: 13, transition: 'color 0.2s' }}
                onMouseEnter={e => ((e.target as HTMLElement).style.color = '#22d3ee')}
                onMouseLeave={e => ((e.target as HTMLElement).style.color = '#475569')}
              >
                {link}
              </a>
            ))}
          </div>

          <p style={{ color: '#334155', fontSize: 12 }}>© 2026 SupplyGuard AI. All rights reserved.</p>
        </div>

        {/* Gradient line */}
        <div style={{ maxWidth: 1440, margin: '48px auto 0', height: 1, background: 'linear-gradient(to right, rgba(99,102,241,0.2), rgba(236,72,153,0.2), rgba(34,211,238,0.2))' }}/>
      </footer>
    </>
  )
}