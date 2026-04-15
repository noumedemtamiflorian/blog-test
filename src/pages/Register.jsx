import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiMail, FiLock, FiUser, FiUserPlus } from 'react-icons/fi'

export default function Register() {
  const [form, setForm] = useState({
    email: '', password: '', nom: '', prenom: '', pseudo: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await signUp(form.email, form.password, {
      nom: form.nom,
      prenom: form.prenom,
      pseudo: form.pseudo
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2><FiUserPlus /> Inscription</h2>
        <p className="auth-subtitle">Créez votre compte</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text" name="nom"
                value={form.nom} onChange={handleChange}
                placeholder="Votre nom" required
              />
            </div>
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text" name="prenom"
                value={form.prenom} onChange={handleChange}
                placeholder="Votre prénom" required
              />
            </div>
          </div>

          <div className="form-group">
            <label><FiUser /> Pseudo</label>
            <input
              type="text" name="pseudo"
              value={form.pseudo} onChange={handleChange}
              placeholder="Votre pseudo" required
            />
          </div>

          <div className="form-group">
            <label><FiMail /> Email</label>
            <input
              type="email" name="email"
              value={form.email} onChange={handleChange}
              placeholder="votre@email.com" required
            />
          </div>

          <div className="form-group">
            <label><FiLock /> Mot de passe</label>
            <input
              type="password" name="password"
              value={form.password} onChange={handleChange}
              placeholder="Minimum 6 caractères" required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>

        <p className="auth-footer">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
