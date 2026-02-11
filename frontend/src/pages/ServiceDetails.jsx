import React, { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext.jsx'

function toDateTimeLocalValue(date) {
  const pad = (n) => String(n).padStart(2, '0')
  const yyyy = date.getFullYear()
  const mm = pad(date.getMonth() + 1)
  const dd = pad(date.getDate())
  const hh = pad(date.getHours())
  const min = pad(date.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`
}

export default function ServiceDetails() {
  const { id } = useParams()
  const { user } = useAuth()

  const [service, setService] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [bookingDate, setBookingDate] = useState(() => toDateTimeLocalValue(new Date(Date.now() + 60 * 60 * 1000)))
  const [comment, setComment] = useState('')

  const canBook = !!user
  const canReview = !!user

  const providerName = useMemo(() => service?.providerId?.name || 'Coach', [service])

  const load = async () => {
    try {
      setLoading(true)
      setError('')
      const [serviceRes, reviewsRes] = await Promise.all([
        api.get(`/services/${id}`),
        api.get(`/reviews/service/${id}`)
      ])
      setService(serviceRes.data)
      setReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : [])
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load service')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const createBooking = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const payload = {
        serviceId: id,
        userId: user._id,
        bookingDate: new Date(bookingDate).toISOString(),
        status: 'pending'
      }
      await api.post('/bookings', payload)
      setSuccess('Booking created! (status: pending)')
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to create booking')
    }
  }

  const submitReview = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const payload = { serviceId: id, userId: user._id, comment }
      await api.post('/reviews', payload)
      setComment('')
      setSuccess('Review added!')
      await load()
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to add review')
    }
  }

  if (loading) return <div className="card">Loading...</div>
  if (error && !service) return <div className="error">{error}</div>

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0 }}>{service?.title}</h1>
          <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
            Coach: {providerName}
          </p>
        </div>
        <Link to="/" className="btn btnGhost">
          ← Back
        </Link>
      </div>

      {service?.description && <div className="card">{service.description}</div>}

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="grid">
        <section className="card" style={{ gridColumn: 'span 6' }}>
          <h2 style={{ marginTop: 0 }}>Book a session</h2>
          {!canBook ? (
            <p className="muted">
              Please <Link to="/login">login</Link> to book.
            </p>
          ) : (
            <form className="stack" onSubmit={createBooking}>
              <div>
                <label className="label">Date & time</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
                <p className="muted" style={{ marginTop: 8 }}>
                  Tip: the backend prevents double-booking for the same service and date/time.
                </p>
              </div>
              <button className="btn btnPrimary" type="submit">
                Book now
              </button>
            </form>
          )}
        </section>

        <section className="card" style={{ gridColumn: 'span 6' }}>
          <h2 style={{ marginTop: 0 }}>Reviews</h2>
          {reviews.length === 0 ? (
            <p className="muted">No reviews yet.</p>
          ) : (
            <div className="stack">
              {reviews.map((r) => (
                <div key={r._id} className="card" style={{ padding: 12 }}>
                  <p style={{ margin: 0 }}>{r.comment}</p>
                  <p className="muted" style={{ margin: '8px 0 0' }}>
                    User: {r.userId?.name || 'Unknown'}
                  </p>
                </div>
              ))}
            </div>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />

          {!canReview ? (
            <p className="muted">
              Please <Link to="/login">login</Link> to write a review.
            </p>
          ) : (
            <form className="stack" onSubmit={submitReview}>
              <div>
                <label className="label">Your review</label>
                <textarea
                  className="input"
                  rows={4}
                  placeholder="Write something helpful (min 5 characters)"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </div>
              <button className="btn btnPrimary" type="submit" disabled={comment.trim().length < 5}>
                Submit review
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
