'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Order {
  id: string
  supplier_id: string
  customer_name: string
  customer_email: string
  product: string
  quantity: number
  status: string
  expected_delivery: string
  route: string
  created_at: string
  suppliers?: { name: string; location: string }
}

type TabType = 'all' | 'active' | 'delayed' | 'rerouted'

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabType>('all')

  useEffect(() => { fetchOrders() }, [])

  async function fetchOrders() {
    setLoading(true)
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      setOrders(data.orders || [])
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    if (status === 'active') return '#68e04b'
    if (status === 'delayed') return '#facc15'
    if (status === 'rerouted') return '#60a5fa'
    return '#a68992'
  }

  const filtered = orders.filter(o => {
    if (activeTab === 'all') return true
    return o.status === activeTab
  })

  const counts = {
    all: orders.length,
    active: orders.filter(o => o.status === 'active').length,
    delayed: orders.filter(o => o.status === 'delayed').length,
    rerouted: orders.filter(o => o.status === 'rerouted').length,
  }

  const tabs: { key: TabType; label: string }[] = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'active', label: `Active (${counts.active})` },
    { key: 'delayed', label: `Delayed (${counts.delayed})` },
    { key: 'rerouted', label: `Rerouted (${counts.rerouted})` },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #131313; font-family: 'Inter', sans-serif; color: #e5e2e1; }
        .sidebar-link { transition: all 0.2s ease; }
        .sidebar-link:hover { background: #1c1b1b; color: #ffb0cd; }
        .table-row { transition: background 0.15s ease; }
        .table-row:hover { background: #2a2a2a; }
        .tab-btn { transition: all 0.2s ease; }
        .tab-btn:hover { color: #e5e2e1; }
      `}</style>

      <div style={{ background: '#131313', color: '#e5e2e1', minHeight: '100vh' }}>

        {/* Top Bar */}
        <header style={{
          background: '#131313',
          position: 'fixed', top: 0, left: 0, right: 0,
          zIndex: 50,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 32px',
          borderBottom: '1px solid rgba(87,64,72,0.15)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <span style={{ fontFamily: 'Manrope', fontSize: 22, fontWeight: 900, letterSpacing: '-0.03em', color: '#ffb0cd' }}>
              SupplyGuard AI
            </span>
            <nav style={{ display: 'flex', gap: 24 }}>
              {['Dashboard', 'Inventory', 'Orders', 'Fleet', 'Analytics'].map((item, i) => (
                <a key={item} href={i === 0 ? '/' : '#'} style={{
                  color: i === 2 ? '#ffb0cd' : '#debec8',
                  textDecoration: 'none',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  borderBottom: i === 2 ? '2px solid #ffb0cd' : 'none',
                  paddingBottom: i === 2 ? 4 : 0,
                }}>
                  {item}
                </a>
              ))}
            </nav>
          </div>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, #ffb0cd, #f751a1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 800, color: '#640039',
            fontFamily: 'Manrope',
          }}>S</div>
        </header>

        <div style={{ display: 'flex', paddingTop: 64, minHeight: '100vh' }}>

          {/* Sidebar */}
          <aside style={{
            width: 256, background: '#0e0e0e',
            position: 'fixed', left: 0, top: 64,
            height: 'calc(100vh - 64px)',
            display: 'flex', flexDirection: 'column',
            borderRight: '1px solid rgba(87,64,72,0.1)',
            zIndex: 40,
          }}>
            {/* Logo */}
            <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                background: '#2a2a2a',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18,
              }}>⚡</div>
              <div>
                <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 13, color: '#e5e2e1' }}>
                  Command Center
                </h2>
                <p style={{ fontSize: 10, color: '#68e04b', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                  Active Ops
                </p>
              </div>
            </div>

            {/* Nav */}
            <div style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {[
                { label: 'Dashboard', icon: '🌐', href: '/' },
                { label: 'Monitor Agent', icon: '🔍', href: '/monitor' },
                { label: 'Orders', icon: '📋', href: '/orders', active: true },
                { label: 'Risk Analytics', icon: '⚠️', href: '/risk' },
                { label: 'Suppliers', icon: '📦', href: '/suppliers' },
                { label: 'Rerouting', icon: '🔄', href: '/rerouting' },
              ].map(item => (
                <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                  <div className="sidebar-link" style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 16px', borderRadius: 8,
                    background: item.active ? '#1c1b1b' : 'transparent',
                    color: item.active ? '#ffb0cd' : '#debec8',
                    borderRight: item.active ? '4px solid #ffb0cd' : '4px solid transparent',
                    fontSize: 13, fontWeight: item.active ? 700 : 400,
                    cursor: 'pointer',
                  }}>
                    <span style={{ fontSize: 16 }}>{item.icon}</span>
                    {item.label}
                  </div>
                </Link>
              ))}
            </div>

            {/* Create Order Button */}
            <div style={{ padding: '16px', borderTop: '1px solid rgba(87,64,72,0.1)' }}>
              <button style={{
                width: '100%',
                background: '#f751a1',
                color: '#3e0022',
                border: 'none',
                borderRadius: 12,
                padding: '10px 16px',
                fontFamily: 'Manrope',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}>
                + Create Order
              </button>
            </div>
          </aside>

          {/* Main */}
          <main style={{ flex: 1, marginLeft: 256, padding: 32 }}>

            {/* Page Header */}
            <header style={{ marginBottom: 40 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                    <span style={{ fontSize: 28 }}>📋</span>
                    <h1 style={{ fontFamily: 'Manrope', fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em' }}>
                      Orders
                    </h1>
                  </div>
                  <p style={{ color: '#debec8', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    {loading ? '...' : `${orders.length} active orders across all suppliers`}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button style={{
                    padding: '10px 20px',
                    background: 'transparent',
                    border: '1px solid rgba(87,64,72,0.3)',
                    borderRadius: 999,
                    color: '#e5e2e1',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}>
                    Export Manifest
                  </button>
                  <button style={{
                    padding: '10px 20px',
                    background: '#2a2a2a',
                    border: '1px solid rgba(87,64,72,0.3)',
                    borderRadius: 12,
                    color: '#e5e2e1',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                    All Orders ▾
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', borderBottom: '1px solid rgba(87,64,72,0.2)' }}>
                {tabs.map(tab => (
                  <button
                    key={tab.key}
                    className="tab-btn"
                    onClick={() => setActiveTab(tab.key)}
                    style={{
                      padding: '12px 24px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: activeTab === tab.key ? '2px solid #ec4899' : '2px solid transparent',
                      color: activeTab === tab.key ? '#e5e2e1' : '#a68992',
                      fontSize: 13,
                      fontWeight: activeTab === tab.key ? 700 : 400,
                      cursor: 'pointer',
                      marginBottom: -1,
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </header>

            {/* Orders Table */}
            <div style={{
              background: '#1c1b1b',
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              marginBottom: 32,
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(28,27,27,0.5)' }}>
                    {['Order ID', 'Customer', 'Product', 'Supplier', 'Quantity', 'Delivery', 'Status', 'Route'].map(col => (
                      <th key={col} style={{
                        padding: '20px 24px',
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#debec8',
                        textAlign: col === 'Quantity' ? 'center' : 'left',
                      }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} style={{ padding: 48, textAlign: 'center', color: '#a68992' }}>
                        Loading orders...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: 48, textAlign: 'center', color: '#a68992' }}>
                        No {activeTab} orders found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((order, i) => (
                      <tr key={order.id} className="table-row" style={{
                        borderTop: '1px solid rgba(87,64,72,0.12)',
                      }}>
                        {/* Order ID */}
                        <td style={{ padding: '24px', fontFamily: 'monospace', fontSize: 13, color: '#ffb0cd' }}>
                          #{String(i + 1).padStart(3, '0')}
                        </td>

                        {/* Customer */}
                        <td style={{ padding: '24px', fontSize: 13, fontWeight: 600, color: '#e5e2e1' }}>
                          {order.customer_name || 'Unknown'}
                        </td>

                        {/* Product */}
                        <td style={{ padding: '24px', fontSize: 13, color: '#debec8' }}>
                          {order.product}
                        </td>

                        {/* Supplier */}
                        <td style={{ padding: '24px', fontSize: 13, color: '#debec8' }}>
                          {order.status === 'rerouted' ? (
                            <div>
                              <span style={{ textDecoration: 'line-through', opacity: 0.4, fontSize: 11 }}>
                                Original
                              </span>
                              <br />
                              <span style={{ color: '#e5e2e1' }}>
                                {order.suppliers?.name || 'Unknown'}
                              </span>
                            </div>
                          ) : (
                            order.suppliers?.name || 'Unknown'
                          )}
                        </td>

                        {/* Quantity */}
                        <td style={{ padding: '24px', fontSize: 13, fontWeight: 500, textAlign: 'center' }}>
                          {order.quantity?.toLocaleString()} units
                        </td>

                        {/* Delivery */}
                        <td style={{ padding: '24px' }}>
                          <div>
                            <span style={{ fontSize: 13, color: '#debec8' }}>
                              {order.expected_delivery
                                ? new Date(order.expected_delivery).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                : 'TBD'}
                            </span>
                            {order.status === 'delayed' && (
                              <div style={{
                                display: 'inline-block',
                                marginTop: 4,
                                background: 'rgba(147,0,10,0.15)',
                                color: '#ffb4ab',
                                border: '1px solid rgba(255,180,171,0.2)',
                                padding: '2px 6px',
                                borderRadius: 4,
                                fontSize: 10,
                                fontWeight: 700,
                              }}>
                                +3 days
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                              width: 8, height: 8, borderRadius: '50%',
                              background: getStatusColor(order.status),
                              boxShadow: `0 0 8px ${getStatusColor(order.status)}80`,
                            }}/>
                            <span style={{
                              fontSize: 11,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.08em',
                              color: getStatusColor(order.status),
                            }}>
                              {order.status}
                            </span>
                          </div>
                        </td>

                        {/* Route */}
                        <td style={{ padding: '24px' }}>
                          {order.route ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#debec8', flexWrap: 'wrap' }}>
                              {order.status === 'rerouted' && (
                                <span style={{
                                  background: 'rgba(96,165,250,0.15)',
                                  color: '#60a5fa',
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  fontSize: 9,
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  marginRight: 4,
                                }}>
                                  Rerouted
                                </span>
                              )}
                              {order.route.split('→').map((stop, j, arr) => (
                                <span key={j} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <span style={{ color: j === arr.length - 1 ? '#e5e2e1' : '#debec8' }}>
                                    {stop.trim()}
                                  </span>
                                  {j < arr.length - 1 && (
                                    <span style={{ color: '#574048', fontSize: 12 }}>→</span>
                                  )}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span style={{ color: '#574048', fontSize: 12 }}>No route</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Summary Bento */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                {
                  label: 'Transit Efficiency',
                  value: '94.2',
                  suffix: '%',
                  suffixColor: '#ffb0cd',
                  extra: null,
                  bar: true,
                  barPct: '94%',
                },
                {
                  label: 'Delayed Value',
                  value: '$1.2',
                  suffix: 'M',
                  suffixColor: '#facc15',
                  extra: '↑ 12% from last week',
                  bar: false,
                },
                {
                  label: 'Active Carriers',
                  value: '18',
                  suffix: '',
                  suffixColor: '',
                  extra: null,
                  bar: false,
                  icon: '🚢',
                },
                {
                  label: 'System Health',
                  value: 'OPTIMAL',
                  suffix: '',
                  suffixColor: '',
                  extra: 'All nodes reporting nominal latency',
                  bar: false,
                  highlight: true,
                },
              ].map(card => (
                <div key={card.label} style={{
                  background: card.highlight ? '#f751a1' : '#1c1b1b',
                  borderRadius: 16,
                  padding: 24,
                  border: card.highlight ? 'none' : '1px solid rgba(87,64,72,0.15)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 120,
                }}>
                  {card.icon && (
                    <span style={{
                      position: 'absolute', right: -10, bottom: -10,
                      fontSize: 64, opacity: 0.05,
                    }}>
                      {card.icon}
                    </span>
                  )}
                  <p style={{
                    fontSize: 10, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.1em',
                    color: card.highlight ? 'rgba(62,0,34,0.8)' : '#debec8',
                    marginBottom: 8,
                  }}>
                    {card.label}
                  </p>
                  <p style={{
                    fontFamily: 'Manrope', fontSize: card.highlight ? 20 : 28,
                    fontWeight: 800,
                    color: card.highlight ? '#3e0022' : '#e5e2e1',
                  }}>
                    {card.value}
                    {card.suffix && (
                      <span style={{ fontSize: 13, color: card.suffixColor, marginLeft: 4, fontWeight: 500 }}>
                        {card.suffix}
                      </span>
                    )}
                  </p>
                  {card.bar && (
                    <div style={{
                      height: 4, background: '#353534',
                      borderRadius: 999, marginTop: 12, overflow: 'hidden',
                    }}>
                      <div style={{ height: '100%', width: card.barPct, background: '#ffb0cd', borderRadius: 999 }}/>
                    </div>
                  )}
                  {card.extra && (
                    <p style={{
                      fontSize: 10, fontWeight: 600, marginTop: 8,
                      color: card.highlight ? 'rgba(62,0,34,0.7)' : '#ffb4ab',
                    }}>
                      {card.extra}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </>
  )
}

