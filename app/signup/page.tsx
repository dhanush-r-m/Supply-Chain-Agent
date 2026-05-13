'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-client'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSignup() {
    if (!email || !password || !confirm) {
      setError('Please fill in all fields')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0a0a0f',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          background: '#111118', border: '1px solid rgba(0,230,161,0.2)',
          borderRadius: 20, padding: 48, maxWidth: 400, textAlign: 'center',
        }}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>📧</p>
          <h2 style={{
            fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700,
            color: '#00e6a1', marginBottom: 12,
          }}>
            Check your email!
          </h2>
          <p style={{ color: '#888', fontSize: 14, lineHeight: 1.6 }}>
            We sent a confirmation link to <strong style={{ color: '#e4e1e9' }}>{email}</strong>.
            Click the link to activate your account.
          </p>
          <Link href="/login" style={{
            display: 'inline-block', marginTop: 24,
            color: '#00e6a1', textDecoration: 'none', fontWeight: 600,
          }}>
            ← Back to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'Inter', sans-serif; }
        input:focus { border-color: #00e6a1 !important; outline: none; }
        .btn { transition: all 0.2s ease; }
        .btn:hover { opacity: 0.9; }
        .btn:active { transform: scale(0.98); }
      `}</style>

      <div style={{
        minHeight: '100vh', background: '#0a0a0f',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}>
        <div style={{
          width: '100%', maxWidth: 420,
          background: '#111118', border: '1px solid rgba(0,230,161,0.2)',
          borderRadius: 20, padding: 40,
        }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <h1 style={{
              fontFamily: 'Space Grotesk', fontSize: 28, fontWeight: 900,
              background: 'linear-gradient(to right, #77ffc2, #00e6a1)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              marginBottom: 8,
            }}>
              SupplyGuard AI
            </h1>
            <p style={{ color: '#888', fontSize: 14 }}>Create your account</p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(147,0,10,0.1)', border: '1px solid rgba(255,180,171,0.3)',
              borderRadius: 8, padding: '10px 14px',
              color: '#ffb4ab', fontSize: 13, marginBottom: 20,
            }}>
              ❌ {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Email', value: email, set: setEmail, type: 'email', placeholder: 'you@company.com' },
              { label: 'Password', value: password, set: setPassword, type: 'password', placeholder: '••••••••' },
              { label: 'Confirm Password', value: confirm, set: setConfirm, type: 'password', placeholder: '••••••••' },
            ].map(field => (
              <div key={field.label}>
                <label style={{
                  fontSize: 11, fontWeight: 700, color: '#888',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  display: 'block', marginBottom: 8,
                }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={field.value}
                  onChange={e => field.set(e.target.value)}
                  placeholder={field.placeholder}
                  style={{
                    width: '100%', background: '#0a0a0f',
                    border: '1px solid #333', borderRadius: 10,
                    padding: '12px 16px', color: '#e4e1e9', fontSize: 14,
                    transition: 'border-color 0.2s',
                  }}
                />
              </div>
            ))}

            <button
              onClick={handleSignup}
              disabled={loading}
              className="btn"
              style={{
                width: '100%',
                background: loading ? '#1f1f25' : 'linear-gradient(135deg, #00e6a1, #00a372)',
                color: loading ? '#555' : '#000',
                border: 'none', borderRadius: 10, padding: '14px',
                fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 15,
                cursor: loading ? 'not-allowed' : 'pointer', marginTop: 8,
              }}
            >
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </div>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: '#888' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#00e6a1', textDecoration: 'none', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}