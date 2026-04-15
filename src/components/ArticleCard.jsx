import { Link } from 'react-router-dom'
import { FiCalendar, FiUser, FiFolder, FiMessageCircle } from 'react-icons/fi'

export default function ArticleCard({ article }) {
  const date = new Date(article.created_at).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <article className="article-card">
      <div className="article-card-category">
        <FiFolder /> {article.categories?.nom || 'Sans catégorie'}
      </div>
      <h2 className="article-card-title">
        <Link to={`/article/${article.id}`}>{article.titre}</Link>
      </h2>
      <p className="article-card-desc">{article.description}</p>
      <div className="article-card-meta">
        <span><FiUser /> {article.profiles?.pseudo || 'Anonyme'}</span>
        <span><FiCalendar /> {date}</span>
        <span><FiMessageCircle /> {article.commentaires?.[0]?.count || 0} commentaires</span>
      </div>
    </article>
  )
}
