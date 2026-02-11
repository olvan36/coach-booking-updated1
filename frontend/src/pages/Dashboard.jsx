import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext.jsx'

function formatDate(d) {
  try {
    return new Date(d).toLocaleString()
  } catch {
    return String(d)
  }
}

export default function Dashboard() {
  const { user } = useAuth()

  const [bookings, setBookings] = useState([])
  const [providerBookings, setProviderBookings] = useState([])
  const [services, setServices] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)

  const isProvider = user?.role === 'provider'

  const load = async () => {
    try {
      setLoading(true)
      setError('')
      const calls = [api.get(`/bookings/user/${user._id}`)]
      if (isProvider) {
        calls.push(api.get(`/services/provider/${user._id}`))
        calls.push(api.get(`/bookings/provider/${user._id}`))
      }

      const [bookingsRes, servicesRes, providerBookingsRes] = await Promise.all(calls)

      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : [])
      if (isProvider) {
        setServices(Array.isArray(servicesRes.data) ? servicesRes.data : [])
        setProviderBookings(Array.isArray(providerBookingsRes.data) ? providerBookingsRes.data : [])
      } else {
        setProviderBookings([])
      }
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onCreateService = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const payload = { title, description, providerId: user._id }
      await api.post('/services', payload)
      setTitle('')
      setDescription('')
      setSuccess('Service created!')
      await load()
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to create service')
    }
  }

  const onDeleteService = async (id) => {
    setError('')
    setSuccess('')
    try {
      await api.delete(`/services/${id}`)
      setSuccess('Service deleted')
      await load()
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to delete service')
    }
  }

  const onCancelBooking = async (bookingId) => {
    setError('')
    setSuccess('')
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: 'cancelled' })
      setSuccess('Booking cancelled')
      await load()
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to cancel booking')
    }
  }

  const onProviderUpdateBooking = async (bookingId, status) => {
    setError('')
    setSuccess('')
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status })
      setSuccess(`Booking ${status}`)
      await load()
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to update booking')
    }
  }

  const pendingCount = useMemo(() => bookings.filter((b) => b.status === 'pending').length, [bookings])

  if (loading) return <div className="card">Loading dashboard...</div>

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0 }}>Dashboard</h1>
          <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
            Logged in as <strong>{user?.name}</strong> ({user?.role}) · Pending bookings: {pendingCount}
          </p>
        </div>
        <Link to="/" className="btn btnGhost">
          Browse services
        </Link>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="grid">
        <section className="card" style={{ gridColumn: 'span 6' }}>
          <h2 style={{ marginTop: 0 }}>My bookings</h2>
          {bookings.length === 0 ? (
            <p className="muted">No bookings yet.</p>
          ) : (
            <div className="stack">
              {bookings.map((b) => (
                <div key={b._id} className="card" style={{ padding: 12 }}>
                  <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{b.serviceId?.title || 'Service'}</div>
                      <div className="muted">{formatDate(b.bookingDate)}</div>
                    </div>
                    <div className="row" style={{ gap: 10 }}>
                      <span className="pill">{b.status}</span>
                      {b.status !== 'cancelled' && (
                        <button className="btn btnDanger" onClick={() => onCancelBooking(b._id)}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {isProvider && (
          <section className="card" style={{ gridColumn: 'span 6' }}>
            <h2 style={{ marginTop: 0 }}>My coach services</h2>

            <form className="stack" onSubmit={onCreateService}>
              <div>
                <label className="label">Title</label>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <button className="btn btnPrimary" type="submit">
                Create service
              </button>
            </form>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />

            {services.length === 0 ? (
              <p className="muted">You haven't created any services.</p>
            ) : (
              <div className="stack">
                {services.map((s) => (
                  <div key={s._id} className="card" style={{ padding: 12 }}>
                    <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{s.title}</div>
                        <div className="muted">{(s.description || '').slice(0, 80)}</div>
                      </div>
                      <div className="row" style={{ gap: 10 }}>
                        <Link className="btn btnGhost" to={`/services/${s._id}`}>
                          View
                        </Link>
                        <button className="btn btnDanger" onClick={() => onDeleteService(s._id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {isProvider && (
          <section className="card" style={{ gridColumn: 'span 12' }}>
            <h2 style={{ marginTop: 0 }}>Bookings for my services</h2>
            <p className="muted" style={{ marginTop: 8 }}>
              When a user books, it appears here. You can confirm, cancel, or complete the booking.
            </p>

            {providerBookings.length === 0 ? (
              <p className="muted">No bookings for your services yet.</p>
            ) : (
              <div className="stack">
                {providerBookings
                  .slice()
                  .sort((a, b) => new Date(b.createdAt || b.bookingDate) - new Date(a.createdAt || a.bookingDate))
                  .map((b) => {
                    const userName = b.userId?.name || 'User'
                    const userEmail = b.userId?.email || ''
                    const serviceTitle = b.serviceId?.title || 'Service'

                    const canConfirm = b.status === 'pending'
                    const canComplete = b.status === 'confirmed'
                    const canCancel = b.status !== 'cancelled' && b.status !== 'completed'

                    return (
                      <div key={b._id} className="card" style={{ padding: 12 }}>
                        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontWeight: 700 }}>{serviceTitle}</div>
                            <div className="muted">{formatDate(b.bookingDate)}</div>
                            <div className="muted" style={{ marginTop: 6 }}>
                              Booked by: <strong>{userName}</strong>{userEmail ? ` · ${userEmail}` : ''}
                            </div>
                          </div>

                          <div className="row" style={{ gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <span className="pill">{b.status}</span>
                            {canConfirm && (
                              <button
                                className="btn btnPrimary"
                                onClick={() => onProviderUpdateBooking(b._id, 'confirmed')}
                              >
                                Confirm
                              </button>
                            )}
                            {canComplete && (
                              <button
                                className="btn btnPrimary"
                                onClick={() => onProviderUpdateBooking(b._id, 'completed')}
                              >
                                Complete
                              </button>
                            )}
                            {canCancel && (
                              <button
                                className="btn btnDanger"
                                onClick={() => onProviderUpdateBooking(b._id, 'cancelled')}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
