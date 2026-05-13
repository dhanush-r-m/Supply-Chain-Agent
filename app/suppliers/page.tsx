'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Supplier {
  id: string
  name: string
  location: string
  country: string
  category: string
  reliability_score: number
  capacity: number
  cost_per_unit: number
  is_active: boolean
}

const CATEGORIES = ['Electronics', 'Automotive', 'Textiles', 'Metal', 'Raw Materials', 'Logistics', 'IT Services', 'Chemicals', 'Heavy Equipment', 'Petrochemicals']

const getCategoryIcon = (cat: string) => {
  const icons: Record<string, string> = {
    Electronics: '💻', Automotive: '🚗', Textiles: '🧵',
    Metal: '⚙️', Logistics: '🚢', 'IT Services': '🖥️',
    Chemicals: '🧪', 'Heavy Equipment': '🏗️',
    Petrochemicals: '🛢️', 'Raw Materials': '📦',
  }
  return icons[cat] || '📦'
}

const getReliabilityColor = (score: number) => {
  if (score >= 9) return '#00e6a1'
  if (score >= 7.5) return '#d0bcff'
  return '#f59e0b'
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [reliabilityVal, setReliabilityVal] = useState(8.5)
  const [form, setForm] = useState({
    name: '', location: '', country: '',
    category: 'Electronics', reliability_score: 8.5,
    capacity: 1000, cost_per_unit: 50,
  })

  useEffect(() => { fetchSuppliers() }, [])

  async function fetchSuppliers() {
    setLoading(true)
    try {
      const res = await fetch('/api/suppliers')
      const data = await res.json()
      setSuppliers(data.suppliers || [])
    } catch (err) {
      console.error('Failed to fetch suppliers:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit() {
    if (!form.name || !form.location || !form.country) {
      setMessage('❌ Please fill in all required fields')
      return
    }
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, reliability_score: reliabilityVal }),
      })
      const data = await res.json()
      if (data.error) {
        setMessage(`❌ ${data.error}`)
      } else {
        setMessage('✅ Supplier added successfully!')
        setForm({ name: '', location: '', country: '', category: 'Electronics', reliability_score: 8.5, capacity: 1000, cost_per_unit: 50 })
        setReliabilityVal(8.5)
        setShowForm(false)
        await fetchSuppliers()
      }
    } catch {
      setMessage('❌ Failed to add supplier')
    } finally {
      setSaving(false)
    }
  }

  async function toggleSupplier(id: string, is_active: boolean) {
    await fetch(`/api/suppliers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !is_active }),
    })
    await fetchSuppliers()
  }

  const avgReliability = suppliers.length
    ? (suppliers.reduce((s, x) => s + x.reliability_score, 0) / suppliers.length).toFixed(1)
    : '0'

  const active = suppliers.filter(s => s.is_active).length

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0b1326; font-family: 'Inter', sans-serif; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0b1326; }
        ::-webkit-scrollbar-thumb { background: #2d3449; border-radius: 10px; }
        .supplier-card { transition: all 0.4s ease; }
        .supplier-card:hover { border-color: rgba(139,92,246,0.4) !important; box-shadow: 0 0 40px rgba(139,92,246,0.12); }
        .sidebar-link { transition: all 0.2s ease; }
        .sidebar-link:hover { background: #131b2e; color: #dae2fd; }
        .add-btn { transition: all 0.2s ease; }
        .add-btn:hover { transform: translateY(-2px); box-shadow: 0 15px 40px rgba(139,92,246,0.4); }
        .add-btn:active { transform: scale(0.97); }
        .toggle-btn { transition: all 0.2s ease; }
        .toggle-btn:hover { opacity: 0.8; }
        input[type=range]::-webkit-slider-thumb { background: #8b5cf6; }
        input, select { outline: none; }
        input:focus, select:focus { ring: 2px solid #8b5cf6; }
      `}</style>

      <div style={{ display: 'flex', minHeight: '100vh', background: '#0b1326', color: '#dae2fd' }}>

        {/* Sidebar */}
        <aside style={{
          width: 256,
          background: '#0b1326',
          boxShadow: '20px 0 40px rgba(6,14,32,0.4)',
          position: 'fixed',
          left: 0,
          top: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 0',
          borderRight: '1px solid rgba(73,68,84,0.1)',
          zIndex: 40,
        }}>
          {/* Logo */}
          <div style={{ padding: '0 24px 32px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, #d0bcff, #a078ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>🔗</div>
            <div>
              <h2 style={{ fontFamily: 'Manrope', fontSize: 18, fontWeight: 900, color: '#8b5cf6', lineHeight: 1 }}>
                SupplyGuard
              </h2>
              <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#958ea0', marginTop: 2 }}>
                Admin Console
              </p>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Overview', icon: '🏠', href: '/' },
              { label: 'Monitor Agent', icon: '🔍', href: '/monitor' },
              { label: 'Risk Matrix', icon: '⚠️', href: '/risk' },
              { label: 'All Suppliers', icon: '📦', href: '/suppliers', active: true },
              { label: 'Orders', icon: '📋', href: '/orders' },
              { label: 'Rerouting', icon: '🔄', href: '/rerouting' },
            ].map(item => (
              <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                <div className="sidebar-link" style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px', borderRadius: 12,
                  background: item.active ? '#171f33' : 'transparent',
                  color: item.active ? '#d0bcff' : '#958ea0',
                  borderRight: item.active ? '4px solid #8b5cf6' : '4px solid transparent',
                  fontFamily: 'Manrope', fontSize: 13, fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  cursor: 'pointer',
                }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  {item.label}
                </div>
              </Link>
            ))}
          </nav>

          {/* Add button */}
          <div style={{ padding: '16px', borderTop: '1px solid rgba(73,68,84,0.2)', marginTop: 16 }}>
            <button
              onClick={() => setShowForm(!showForm)}
              className="add-btn"
              style={{
                width: '100%',
                background: 'linear-gradient(to right, #d0bcff, #a078ff)',
                color: '#3c0091',
                border: 'none',
                borderRadius: 12,
                padding: '12px 16px',
                fontFamily: 'Manrope',
                fontWeight: 800,
                fontSize: 13,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 10px 30px rgba(139,92,246,0.2)',
              }}
            >
              + {showForm ? 'Cancel' : 'Add New Supplier'}
            </button>
          </div>
        </aside>

        {/* Main */}
        <main style={{ marginLeft: 256, flex: 1 }}>

          {/* Top Bar */}
          <header style={{
            position: 'sticky', top: 0, zIndex: 20,
            background: 'rgba(23,31,51,0.6)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(73,68,84,0.08)',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              <span style={{ fontFamily: 'Manrope', fontSize: 20, fontWeight: 700, color: '#dae2fd', letterSpacing: '-0.02em' }}>
                Kinetic Deep
              </span>
              <nav style={{ display: 'flex', gap: 24 }}>
                {['Dashboard', 'Suppliers', 'Inventory', 'Analytics'].map((item, i) => (
                  <a key={item} href="#" style={{
                    fontFamily: 'Manrope', fontSize: 13, fontWeight: 500,
                    color: i === 1 ? '#8b5cf6' : '#958ea0',
                    textDecoration: 'none',
                    borderBottom: i === 1 ? '2px solid #8b5cf6' : 'none',
                    paddingBottom: i === 1 ? 4 : 0,
                    letterSpacing: '0.03em',
                  }}>
                    {item}
                  </a>
                ))}
              </nav>
            </div>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #8b5cf6, #a078ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 800, color: '#fff',
              fontFamily: 'Manrope',
            }}>S</div>
          </header>

          <div style={{ padding: 32, maxWidth: 1280, margin: '0 auto' }}>

            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
              <div>
                <h1 style={{ fontFamily: 'Manrope', fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>
                  📦 Suppliers
                </h1>
                <p style={{ color: '#958ea0', fontStyle: 'italic', opacity: 0.8 }}>
                  {loading ? '...' : `${suppliers.length} suppliers in your network`}
                </p>
              </div>
              <button
                onClick={() => setShowForm(!showForm)}
                className="add-btn"
                style={{
                  background: '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  borderRadius: 12,
                  padding: '12px 32px',
                  fontFamily: 'Manrope',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  boxShadow: '0 10px 30px rgba(139,92,246,0.2)',
                }}
              >
                {showForm ? '✕ Cancel' : '+ Add Supplier'}
              </button>
            </div>

            {/* Message */}
            {message && (
              <div style={{
                background: message.startsWith('✅') ? 'rgba(0,230,161,0.08)' : 'rgba(147,0,10,0.1)',
                border: `1px solid ${message.startsWith('✅') ? 'rgba(0,230,161,0.3)' : 'rgba(255,180,171,0.3)'}`,
                borderRadius: 12, padding: '12px 20px', marginBottom: 24,
                color: message.startsWith('✅') ? '#00e6a1' : '#ffb4ab',
                fontWeight: 600, fontSize: 14,
              }}>
                {message}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: showForm ? '380px 1fr' : '1fr', gap: 32, alignItems: 'start' }}>

              {/* Add Supplier Form */}
              {showForm && (
                <div style={{
                  background: '#131b2e',
                  borderRadius: 24,
                  border: '2px solid rgba(139,92,246,0.3)',
                  padding: 24,
                  boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: 16, right: 16, fontSize: 64, opacity: 0.04 }}>📦</div>
                  <h3 style={{
                    fontFamily: 'Manrope', fontSize: 18, fontWeight: 700,
                    color: '#8b5cf6', marginBottom: 24,
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                    ➕ Add New Supplier
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* Name */}
                    <div>
                      <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0', display: 'block', marginBottom: 6 }}>
                        Supplier Name *
                      </label>
                      <input
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        placeholder="Enter name..."
                        style={{ width: '100%', background: '#171f33', border: 'none', borderRadius: 12, padding: '12px 16px', color: '#dae2fd', fontSize: 14 }}
                      />
                    </div>

                    {/* Location + Country */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0', display: 'block', marginBottom: 6 }}>
                          Location *
                        </label>
                        <input
                          value={form.location}
                          onChange={e => setForm({ ...form, location: e.target.value })}
                          placeholder="City, State"
                          style={{ width: '100%', background: '#171f33', border: 'none', borderRadius: 12, padding: '12px 16px', color: '#dae2fd', fontSize: 14 }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0', display: 'block', marginBottom: 6 }}>
                          Country *
                        </label>
                        <input
                          value={form.country}
                          onChange={e => setForm({ ...form, country: e.target.value })}
                          placeholder="India"
                          style={{ width: '100%', background: '#171f33', border: 'none', borderRadius: 12, padding: '12px 16px', color: '#dae2fd', fontSize: 14 }}
                        />
                      </div>
                    </div>

                    {/* Category */}
                    <div>
                      <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0', display: 'block', marginBottom: 6 }}>
                        Category
                      </label>
                      <select
                        value={form.category}
                        onChange={e => setForm({ ...form, category: e.target.value })}
                        style={{ width: '100%', background: '#171f33', border: 'none', borderRadius: 12, padding: '12px 16px', color: '#dae2fd', fontSize: 14, cursor: 'pointer' }}
                      >
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>

                    {/* Reliability Slider */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0' }}>
                          Reliability Score
                        </label>
                        <span style={{ color: '#8b5cf6', fontWeight: 700, fontFamily: 'Manrope' }}>{reliabilityVal}</span>
                      </div>
                      <input
                        type="range" min="1" max="10" step="0.1"
                        value={reliabilityVal}
                        onChange={e => setReliabilityVal(parseFloat(e.target.value))}
                        style={{ width: '100%', accentColor: '#8b5cf6' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#958ea0', marginTop: 4 }}>
                        <span>1 (Poor)</span><span>10 (Excellent)</span>
                      </div>
                    </div>

                    {/* Capacity + Cost */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0', display: 'block', marginBottom: 6 }}>
                          Monthly Capacity
                        </label>
                        <input
                          type="number" value={form.capacity}
                          onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) })}
                          style={{ width: '100%', background: '#171f33', border: 'none', borderRadius: 12, padding: '12px 16px', color: '#dae2fd', fontSize: 14 }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#958ea0', display: 'block', marginBottom: 6 }}>
                          Cost/Unit ($)
                        </label>
                        <input
                          type="number" value={form.cost_per_unit}
                          onChange={e => setForm({ ...form, cost_per_unit: parseFloat(e.target.value) })}
                          style={{ width: '100%', background: '#171f33', border: 'none', borderRadius: 12, padding: '12px 16px', color: '#dae2fd', fontSize: 14 }}
                        />
                      </div>
                    </div>

                    <p style={{ fontSize: 11, color: '#958ea0', fontStyle: 'italic' }}>
                      📍 Coordinates auto-detected from location
                    </p>

                    <button
                      onClick={handleSubmit}
                      disabled={saving}
                      style={{
                        width: '100%',
                        background: saving ? '#2d3449' : 'linear-gradient(to right, #d0bcff, #a078ff)',
                        color: saving ? '#958ea0' : '#3c0091',
                        border: 'none',
                        borderRadius: 12,
                        padding: '16px',
                        fontFamily: 'Manrope',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: saving ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        marginTop: 8,
                      }}
                    >
                      {saving ? 'Adding...' : 'Add Supplier →'}
                    </button>
                  </div>
                </div>
              )}

              {/* Suppliers List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {loading ? (
                  <p style={{ color: '#958ea0', padding: 32 }}>Loading suppliers...</p>
                ) : (
                  <>
                    {suppliers.map(supplier => (
                      <div key={supplier.id} className="supplier-card" style={{
                        background: '#171f33',
                        borderRadius: 24,
                        border: '1px solid transparent',
                        padding: 24,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 24,
                        opacity: supplier.is_active ? 1 : 0.5,
                        filter: supplier.is_active ? 'none' : 'grayscale(0.5)',
                        position: 'relative',
                        overflow: 'hidden',
                      }}>
                        {/* Icon */}
                        <div style={{
                          width: 64, height: 64, borderRadius: 16,
                          background: '#131b2e',
                          border: '1px solid rgba(73,68,84,0.2)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 28, flexShrink: 0,
                        }}>
                          {getCategoryIcon(supplier.category)}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                            <h4 style={{ fontFamily: 'Manrope', fontSize: 18, fontWeight: 700 }}>
                              {supplier.name}
                            </h4>
                            <span style={{
                              padding: '2px 8px', borderRadius: 6,
                              fontSize: 10, fontWeight: 700,
                              textTransform: 'uppercase', letterSpacing: '0.05em',
                              background: 'rgba(139,92,246,0.15)',
                              color: '#8b5cf6',
                              border: '1px solid rgba(139,92,246,0.3)',
                            }}>
                              {supplier.category}
                            </span>
                            {!supplier.is_active && (
                              <span style={{
                                padding: '2px 8px', borderRadius: 6,
                                fontSize: 10, fontWeight: 700,
                                background: 'rgba(147,0,10,0.15)',
                                color: '#ffb4ab',
                                border: '1px solid rgba(255,180,171,0.2)',
                              }}>
                                Inactive
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: 13, color: '#958ea0', display: 'flex', alignItems: 'center', gap: 4 }}>
                            📍 {supplier.location}, {supplier.country}
                          </p>
                        </div>

                        {/* Stats */}
                        <div style={{
                          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                          gap: 32, padding: '16px 32px',
                          borderLeft: '1px solid rgba(73,68,84,0.15)',
                          borderRight: '1px solid rgba(73,68,84,0.15)',
                        }}>
                          {[
                            { label: 'Reliability', value: `${supplier.reliability_score}`, suffix: '/10', color: getReliabilityColor(supplier.reliability_score) },
                            { label: 'Capacity', value: supplier.capacity?.toLocaleString(), suffix: '', color: '#dae2fd' },
                            { label: 'Cost/Unit', value: `$${supplier.cost_per_unit}`, suffix: '', color: '#dae2fd' },
                          ].map(stat => (
                            <div key={stat.label} style={{ textAlign: 'center' }}>
                              <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#958ea0', marginBottom: 4, fontFamily: 'Manrope' }}>
                                {stat.label}
                              </p>
                              <p style={{ fontFamily: 'Manrope', fontSize: 18, fontWeight: 700, color: stat.color }}>
                                {stat.value}
                                <span style={{ fontSize: 11, opacity: 0.5, fontWeight: 400 }}>{stat.suffix}</span>
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Toggle */}
                        <button
                          className="toggle-btn"
                          onClick={() => toggleSupplier(supplier.id, supplier.is_active)}
                          style={{
                            padding: '8px 20px',
                            borderRadius: 8,
                            border: `1px solid ${supplier.is_active ? 'rgba(255,180,171,0.3)' : 'rgba(0,230,161,0.3)'}`,
                            background: supplier.is_active ? 'rgba(147,0,10,0.1)' : 'rgba(0,230,161,0.08)',
                            color: supplier.is_active ? '#ffb4ab' : '#00e6a1',
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            fontFamily: 'Manrope',
                          }}
                        >
                          {supplier.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    ))}

                    {/* Bottom Data Viz */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
                      {/* Map Panel */}
                      <div style={{
                        background: '#171f33',
                        borderRadius: 24,
                        padding: 24,
                        position: 'relative',
                        overflow: 'hidden',
                        minHeight: 160,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                      }}>
                        {/* Dots */}
                        {[
                          { top: '30%', left: '25%', color: '#d0bcff' },
                          { top: '45%', left: '55%', color: '#00e6a1' },
                          { top: '25%', left: '70%', color: '#f59e0b' },
                          { top: '60%', left: '40%', color: '#d0bcff' },
                        ].map((dot, i) => (
                          <div key={i} style={{
                            position: 'absolute',
                            top: dot.top, left: dot.left,
                            width: 8, height: 8,
                            borderRadius: '50%',
                            background: dot.color,
                            boxShadow: `0 0 8px ${dot.color}`,
                          }}/>
                        ))}
                        <p style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>
                          Route Analysis
                        </p>
                        <p style={{ fontSize: 12, color: '#958ea0' }}>
                          {active} active suppliers across {new Set(suppliers.map(s => s.country)).size} countries
                        </p>
                      </div>

                      {/* Network Health */}
                      <div style={{
                        background: '#171f33',
                        borderRadius: 24,
                        padding: 24,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}>
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#8b5cf6', marginBottom: 8, fontFamily: 'Manrope' }}>
                            Network Health
                          </p>
                          <p style={{ fontFamily: 'Manrope', fontSize: 28, fontWeight: 900 }}>{avgReliability}%</p>
                          <p style={{ fontSize: 12, color: '#958ea0', marginTop: 4, fontStyle: 'italic' }}>
                            Avg reliability across all suppliers
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 48, marginTop: 16 }}>
                          {[60, 80, 40, 90, 70, 100, 75, 85].map((h, i) => (
                            <div key={i} style={{
                              flex: 1,
                              height: `${h}%`,
                              background: `rgba(208,188,255,${0.2 + i * 0.1})`,
                              borderRadius: '2px 2px 0 0',
                            }}/>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}