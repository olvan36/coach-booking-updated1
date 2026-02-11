import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

export default function Home() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setLoading(true)
        const { data } = await api.get('/services')
        if (mounted) setServices(Array.isArray(data) ? data : [])
      } catch (e) {
        if (mounted) setError(e?.response?.data?.message || 'Failed to load services')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return services
    return services.filter((s) => {
      const title = (s.title || '').toLowerCase()
      const desc = (s.description || '').toLowerCase()
      const provider = (s.providerId?.name || '').toLowerCase()
      return title.includes(term) || desc.includes(term) || provider.includes(term)
    })
  }, [q, services])

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'end' }}>
        <div>
          <h1 style={{ margin: 0 }}>Find a sport coach</h1>
          <p className="muted" style={{ marginTop: 8 }}>
            Book training sessions, leave reviews, and manage your bookings.
          </p>
        </div>
        <div className="card" style={{ padding: 12, minWidth: 280 }}>
          <label className="label">Search</label>
          <input
            className="input"
            placeholder="Football, fitness, swimming..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="card">Loading services...</div>
      ) : filtered.length === 0 ? (
        <div className="card">No services found.</div>
      ) : (
        <div className="grid">
          {filtered.map((s) => (
            <Link key={s._id} to={`/services/${s._id}`} className="card" style={{ textDecoration: 'none' }}>
              <div className="stack" style={{ gap: 10 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0 }}>{s.title}</h3>
                  <span className="pill">{s.providerId?.role || 'coach'}</span>
                </div>
                <p className="muted" style={{ margin: 0 }}>
                  {(s.description || 'No description').slice(0, 120)}
                  {(s.description || '').length > 120 ? '...' : ''}
                </p>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="muted">Coach: {s.providerId?.name || 'Unknown'}</span>
                  <span className="muted">View →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
