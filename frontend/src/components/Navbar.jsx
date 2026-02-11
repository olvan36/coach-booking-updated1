import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const onLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="navBar">
      <div className="container navInner">
        <Link to="/" className="brand">
          <span className="brandDot" />
          CoachBooking
        </Link>
        <nav className="navLinks">
          <NavLink to="/" end>
            Services
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <button className="btn btnGhost" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register" className="btn btnPrimary">
                Create account
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
