import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiEdit3, FiLogOut, FiLogIn, FiUser } from 'react-icons/fi'

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <FiEdit3 />
          <span>BlogTest</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="nav-link">Articles</Link>

          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="nav-link nav-admin">Admin</Link>
              )}
              <span className="nav-user">
                <FiUser /> {profile?.pseudo || 'Utilisateur'}
              </span>
              <button onClick={handleSignOut} className="nav-btn-logout">
                <FiLogOut /> Déconnexion
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-btn-login">
              <FiLogIn /> Connexion
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
