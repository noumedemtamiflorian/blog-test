import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import ArticleCard from '../components/ArticleCard'
import { FiSearch } from 'react-icons/fi'

export default function Home() {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
    fetchArticles()
  }, [selectedCategory])

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('nom')
    setCategories(data || [])
  }

  const fetchArticles = async () => {
    setLoading(true)
    let query = supabase
      .from('articles')
      .select(`
        *,
        categories(nom),
        profiles(pseudo),
        commentaires(count)
      `)
      .order('created_at', { ascending: false })

    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory)
    }

    const { data } = await query
    setArticles(data || [])
    setLoading(false)
  }

  const filtered = articles.filter(a =>
    a.titre.toLowerCase().includes(search.toLowerCase()) ||
    a.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="home">
      <header className="home-header">
        <h1>Le Blog</h1>
        <p>Découvrez nos derniers articles</p>
      </header>

      <div className="home-toolbar">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Rechercher un article..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="category-filters">
          <button
            className={`cat-btn ${!selectedCategory ? 'active' : ''}`}
            onClick={() => setSelectedCategory(null)}
          >
            Tous
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`cat-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.nom}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading">Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="empty">Aucun article trouvé.</div>
      ) : (
        <div className="articles-grid">
          {filtered.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  )
}
