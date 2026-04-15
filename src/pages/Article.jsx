import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { FiCalendar, FiUser, FiFolder, FiSend, FiTrash2, FiArrowLeft } from 'react-icons/fi'

export default function Article() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile, isAdmin } = useAuth()
  const [article, setArticle] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetchArticle()
    fetchComments()
  }, [id])

  const fetchArticle = async () => {
    const { data } = await supabase
      .from('articles')
      .select('*, categories(nom), profiles(pseudo)')
      .eq('id', id)
      .single()
    setArticle(data)
    setLoading(false)
  }

  const fetchComments = async () => {
    const { data } = await supabase
      .from('commentaires')
      .select('*, profiles(pseudo)')
      .eq('article_id', id)
      .order('created_at', { ascending: true })
    setComments(data || [])
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setSending(true)

    await supabase.from('commentaires').insert({
      contenu: newComment.trim(),
      article_id: parseInt(id),
      author_id: user.id
    })

    setNewComment('')
    setSending(false)
    fetchComments()
  }

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Supprimer ce commentaire ?')) return
    await supabase.from('commentaires').delete().eq('id', commentId)
    fetchComments()
  }

  if (loading) return <div className="loading">Chargement...</div>
  if (!article) return <div className="empty">Article introuvable.</div>

  const date = new Date(article.created_at).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div className="article-page">
      <button className="btn-back" onClick={() => navigate('/')}>
        <FiArrowLeft /> Retour aux articles
      </button>

      <article className="article-detail">
        <div className="article-detail-category">
          <FiFolder /> {article.categories?.nom || 'Sans catégorie'}
        </div>
        <h1>{article.titre}</h1>
        <div className="article-detail-meta">
          <span><FiUser /> {article.profiles?.pseudo || 'Anonyme'}</span>
          <span><FiCalendar /> {date}</span>
        </div>
        <p className="article-detail-desc">{article.description}</p>
        <div className="article-detail-content">{article.contenu}</div>
      </article>

      <section className="comments-section">
        <h3>Commentaires ({comments.length})</h3>

        {comments.map(comment => (
          <div key={comment.id} className="comment">
            <div className="comment-header">
              <span className="comment-author">
                <FiUser /> {comment.profiles?.pseudo || 'Anonyme'}
              </span>
              <span className="comment-date">
                {new Date(comment.created_at).toLocaleDateString('fr-FR', {
                  day: 'numeric', month: 'short', year: 'numeric',
                  hour: '2-digit', minute: '2-digit'
                })}
              </span>
              {(user?.id === comment.author_id || isAdmin) && (
                <button
                  className="comment-delete"
                  onClick={() => handleDeleteComment(comment.id)}
                >
                  <FiTrash2 />
                </button>
              )}
            </div>
            <p className="comment-content">{comment.contenu}</p>
          </div>
        ))}

        {user ? (
          <form className="comment-form" onSubmit={handleAddComment}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Écrire un commentaire..."
              rows={3}
              required
            />
            <button type="submit" className="btn-primary" disabled={sending}>
              <FiSend /> {sending ? 'Envoi...' : 'Commenter'}
            </button>
          </form>
        ) : (
          <p className="comment-login-msg">
            Connectez-vous pour laisser un commentaire.
          </p>
        )}
      </section>
    </div>
  )
}
