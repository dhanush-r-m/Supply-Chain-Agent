'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin() {
    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  async function handleGoogle() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'Inter', sans-serif; }
        input { outline: none; }
        input:focus { border-color: #00e6a1 !important; }
        .btn { transition: all 0.2s ease; }
        .btn:hover { opacity: 0.9; }
        .btn:active { transform: scale(0.98); }
      `}</style>

      <div style={{
        minHeight: '100vh', background: '#0a0a0f',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}>
        {/* Background glow */}
        <div style={{
          position: 'fixed', top: '20%', left: '50%',
          transform: 'translateX(-50%)',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(0,230,161,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}/>

        <div style={{
          width: '100%', maxWidth: 420,
          background: '#111118',
          border: '1px solid rgba(0,230,161,0.2)',
          borderRadius: 20, padding: 40,
          boxShadow: '0 0 40px rgba(0,230,161,0.05)',
        }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <h1 style={{
              fontFamily: 'Space Grotesk', fontSize: 28, fontWeight: 900,
              background: 'linear-gradient(to right, #77ffc2, #00e6a1)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              marginBottom: 8,
            }}>
              SupplyGuard AI
            </h1>
            <p style={{ color: '#888', fontSize: 14 }}>
              Sign in to your account
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: 'rgba(147,0,10,0.1)',
              border: '1px solid rgba(255,180,171,0.3)',
              borderRadius: 8, padding: '10px 14px',
              color: '#ffb4ab', fontSize: 13, marginBottom: 20,
            }}>
              ❌ {error}
            </div>
          )}

          {/* Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{
                fontSize: 11, fontWeight: 700, color: '#888',
                textTransform: 'uppercase', letterSpacing: '0.08em',
                display: 'block', marginBottom: 8,
              }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="you@company.com"
                style={{
                  width: '100%', background: '#0a0a0f',
                  border: '1px solid #333', borderRadius: 10,
                  padding: '12px 16px', color: '#e4e1e9', fontSize: 14,
                  transition: 'border-color 0.2s',
                }}
              />
            </div>

            <div>
              <label style={{
                fontSize: 11, fontWeight: 700, color: '#888',
                textTransform: 'uppercase', letterSpacing: '0.08em',
                display: 'block', marginBottom: 8,
              }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="••••••••"
                style={{
                  width: '100%', background: '#0a0a0f',
                  border: '1px solid #333', borderRadius: 10,
                  padding: '12px 16px', color: '#e4e1e9', fontSize: 14,
                  transition: 'border-color 0.2s',
                }}
              />
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="btn"
              style={{
                width: '100%',
                background: loading ? '#1f1f25' : 'linear-gradient(135deg, #00e6a1, #00a372)',
                color: loading ? '#555' : '#000',
                border: 'none', borderRadius: 10,
                padding: '14px', fontFamily: 'Space Grotesk',
                fontWeight: 700, fontSize: 15,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: 8,
              }}
            >
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>

            {/* Divider */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0',
            }}>
              <div style={{ flex: 1, height: 1, background: '#222' }}/>
              <span style={{ color: '#555', fontSize: 12 }}>or</span>
              <div style={{ flex: 1, height: 1, background: '#222' }}/>
            </div>

            {/* Google */}
            <button
              onClick={handleGoogle}
              className="btn"
              style={{
                width: '100%', background: '#1f1f25',
                border: '1px solid #333', borderRadius: 10,
                padding: '12px', color: '#e4e1e9',
                fontWeight: 600, fontSize: 14,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: 10,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Footer */}
          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: '#888' }}>
            Don't have an account?{' '}
            <Link href="/signup" style={{ color: '#00e6a1', textDecoration: 'none', fontWeight: 600 }}>
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}