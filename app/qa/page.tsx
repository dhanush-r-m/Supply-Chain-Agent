'use client'

import { useState } from 'react'
import Link from 'next/link'

interface Message {
  role: 'user' | 'agent'
  content: string
  time: string
}

const SAMPLE_QUESTIONS = [
  'Which suppliers are at highest risk?',
  'How many active orders do we have?',
  'What disruptions are currently active?',
  'Which supplier has the best reliability?',
  'Are there any critical alerts?',
]

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0a0a0f',
    color: '#e4e1e9',
    display: 'flex',
    flexDirection: 'column' as const,
  },

  container: {
    flex: 1,
    maxWidth: 800,
    width: '100%',
    margin: '0 auto',
    padding: '32px 24px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 24,
  },

  input: {
    flex: 1,
    background: '#1f1f25',
    border: '1px solid rgba(42,41,47,0.6)',
    borderRadius: 12,
    padding: '14px 18px',
    color: '#e4e1e9',
    fontSize: 14,
    outline: 'none',
  },
}

export default function QAPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const getCurrentTime = () =>
    new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })

  const isHistoricalQuestion = (question: string) => {
    const keywords = [
      'history',
      'pattern',
      'before',
      'most',
      'which supplier',
    ]

    return keywords.some(keyword =>
      question.toLowerCase().includes(keyword)
    )
  }

  const createMessage = (
    role: Message['role'],
    content: string
  ): Message => ({
    role,
    content,
    time: getCurrentTime(),
  })

  const askQuestion = async (question: string) => {
    if (!question.trim() || loading) return

    const userMessage = createMessage('user', question)

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const historical = isHistoricalQuestion(question)

      const response = await fetch(
        historical ? '/api/memory' : '/api/qa',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            historical
              ? { query: question }
              : { question }
          ),
        }
      )

      const data = await response.json()

      const agentMessage = createMessage(
        'agent',
        data.answer || data.error || 'No response available.'
      )

      setMessages(prev => [...prev, agentMessage])
    } catch (error) {
      console.error(error)

      setMessages(prev => [
        ...prev,
        createMessage(
          'agent',
          'Failed to get response. Please try again.'
        ),
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          background: #0a0a0f;
          font-family: 'Inter', sans-serif;
        }

        .msg-enter {
          animation: fadeUp 0.3s ease;
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .sample-btn {
          transition: all 0.2s ease;
        }

        .sample-btn:hover {
          background: rgba(0,230,161,0.1);
          border-color: #00e6a1;
        }
      `}</style>

      <div style={styles.page}>
        {/* Header */}
        <header
          style={{
            background: '#0e0e13',
            borderBottom: '1px solid rgba(42,41,47,0.3)',
            padding: '16px 40px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Link
              href="/dashboard"
              style={{
                color: '#888',
                textDecoration: 'none',
                fontSize: 13,
              }}
            >
              ← Back to Dashboard
            </Link>

            <h1
              style={{
                marginTop: 8,
                color: '#00e6a1',
                fontSize: 24,
                fontFamily: 'Space Grotesk',
              }}
            >
              🤖 Supply Chain Q&A Agent
            </h1>
          </div>

          <div
            style={{
              background: '#1f1f25',
              padding: '8px 14px',
              borderRadius: 999,
              color: '#00e6a1',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            AI Active
          </div>
        </header>

        {/* Main */}
        <div style={styles.container}>
          {/* Sample Questions */}
          {messages.length === 0 && (
            <div>
              <p
                style={{
                  textAlign: 'center',
                  marginBottom: 16,
                  color: '#666',
                  fontSize: 13,
                }}
              >
                Ask anything about your supply chain
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  justifyContent: 'center',
                }}
              >
                {SAMPLE_QUESTIONS.map(question => (
                  <button
                    key={question}
                    className="sample-btn"
                    onClick={() => askQuestion(question)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 999,
                      border:
                        '1px solid rgba(42,41,47,0.6)',
                      background: 'transparent',
                      color: '#888',
                      cursor: 'pointer',
                    }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className="msg-enter"
                style={{
                  display: 'flex',
                  justifyContent:
                    message.role === 'user'
                      ? 'flex-end'
                      : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '80%',
                    padding: '14px 18px',
                    borderRadius: 16,
                    background:
                      message.role === 'user'
                        ? 'rgba(0,230,161,0.12)'
                        : '#1f1f25',
                  }}
                >
                  <p
                    style={{
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {message.content}
                  </p>

                  <p
                    style={{
                      marginTop: 6,
                      fontSize: 10,
                      color: '#666',
                      textAlign: 'right',
                    }}
                  >
                    {message.time}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="msg-enter">
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 16,
                    background: '#1f1f25',
                    width: 'fit-content',
                  }}
                >
                  Querying supply chain data...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              marginTop: 'auto',
            }}
          >
            <input
              value={input}
              disabled={loading}
              placeholder="Ask about your supply chain..."
              style={styles.input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  askQuestion(input)
                }
              }}
            />

            <button
              disabled={loading || !input.trim()}
              onClick={() => askQuestion(input)}
              style={{
                padding: '14px 28px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                background: '#00e6a1',
                color: '#000',
                fontWeight: 700,
              }}
            >
              {loading ? '...' : 'Ask →'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}