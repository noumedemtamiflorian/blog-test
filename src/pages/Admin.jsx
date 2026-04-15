import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import {
  FiPlus, FiTrash2, FiEdit, FiSave, FiX, FiFolder, FiFileText
} from 'react-icons/fi'

export default function Admin() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('articles')

  // Articles state
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [showArticleForm, setShowArticleForm] = useState(false)
  const [editingArticle, setEditingArticle] = useState(null)
  const [articleForm, setArticleForm] = useState({
    titre: '', description: '', contenu: '', category_id: ''
  })

  // Categories state
  const [showCatForm, setShowCatForm] = useState(false)
  const [catName, setCatName] = useState('')
  const [editingCat, setEditingCat] = useState(null)

  useEffect(() => {
    if (!isAdmin) { navigate('/'); return }
    fetchAll()
  }, [isAdmin])

  const fetchAll = () => {
    fetchArticles()
    fetchCategories()
  }

  const fetchArticles = async () => {
    const { data } = await supabase
      .from('articles')
      .select('*, categories(nom)')
      .order('created_at', { ascending: false })
    setArticles(data || [])
  }

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('nom')
    setCategories(data || [])
  }

  // ========== CATEGORIES ==========
  const handleSaveCategory = async () => {
    if (!catName.trim()) return
    if (editingCat) {
      await supabase.from('categories')
        .update({ nom: catName.trim() })
        .eq('id', editingCat.id)
    } else {
      await supabase.from('categories')
        .insert({ nom: catName.trim() })
    }
    setCatName('')
    setEditingCat(null)
    setShowCatForm(false)
    fetchCategories()
  }

  const handleEditCategory = (cat) => {
    setEditingCat(cat)
    setCatName(cat.nom)
    setShowCatForm(true)
  }

  const handleDeleteCategory = async (id) => {
    if (!confirm('Supprimer cette catégorie ?')) return
    await supabase.from('categories').delete().eq('id', id)
    fetchCategories()
  }

  // ========== ARTICLES ==========
  const handleArticleChange = (e) => {
    setArticleForm({ ...articleForm, [e.target.name]: e.target.value })
  }

  const handleSaveArticle = async () => {
    if (!articleForm.titre.trim() || !articleForm.contenu.trim()) return

    const payload = {
      titre: articleForm.titre.trim(),
      description: articleForm.description.trim(),
      contenu: articleForm.contenu.trim(),
      category_id: articleForm.category_id || null,
      author_id: user.id
    }

    if (editingArticle) {
      await supabase.from('articles')
        .update(payload)
        .eq('id', editingArticle.id)
    } else {
      await supabase.from('articles').insert(payload)
    }

    resetArticleForm()
    fetchArticles()
  }

  const handleEditArticle = (article) => {
    setEditingArticle(article)
    setArticleForm({
      titre: article.titre,
      description: article.description || '',
      contenu: article.contenu,
      category_id: article.category_id || ''
    })
    setShowArticleForm(true)
  }

  const handleDeleteArticle = async (id) => {
    if (!confirm('Supprimer cet article et tous ses commentaires ?')) return
    await supabase.from('articles').delete().eq('id', id)
    fetchArticles()
  }

  const resetArticleForm = () => {
    setArticleForm({ titre: '', description: '', contenu: '', category_id: '' })
    setEditingArticle(null)
    setShowArticleForm(false)
  }

  return (
    <div className="admin-page">
      <h1>Administration</h1>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${tab === 'articles' ? 'active' : ''}`}
          onClick={() => setTab('articles')}
        >
          <FiFileText /> Articles ({articles.length})
        </button>
        <button
          className={`admin-tab ${tab === 'categories' ? 'active' : ''}`}
          onClick={() => setTab('categories')}
        >
          <FiFolder /> Catégories ({categories.length})
        </button>
      </div>

      {/* ========== TAB CATEGORIES ========== */}
      {tab === 'categories' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>Catégories</h2>
            <button className="btn-primary" onClick={() => {
              setShowCatForm(true); setEditingCat(null); setCatName('')
            }}>
              <FiPlus /> Nouvelle catégorie
            </button>
          </div>

          {showCatForm && (
            <div className="admin-form-inline">
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Nom de la catégorie"
              />
              <button className="btn-success" onClick={handleSaveCategory}>
                <FiSave /> Enregistrer
              </button>
              <button className="btn-secondary" onClick={() => {
                setShowCatForm(false); setEditingCat(null); setCatName('')
              }}>
                <FiX /> Annuler
              </button>
            </div>
          )}

          <div className="admin-list">
            {categories.map(cat => (
              <div key={cat.id} className="admin-list-item">
                <span>{cat.nom}</span>
                <div className="admin-actions">
                  <button onClick={() => handleEditCategory(cat)}><FiEdit /></button>
                  <button onClick={() => handleDeleteCategory(cat.id)} className="btn-danger-icon"><FiTrash2 /></button>
                </div>
              </div>
            ))}
            {categories.length === 0 && <p className="empty-small">Aucune catégorie.</p>}
          </div>
        </div>
      )}

      {/* ========== TAB ARTICLES ========== */}
      {tab === 'articles' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>Articles</h2>
            <button className="btn-primary" onClick={() => {
              setShowArticleForm(true); setEditingArticle(null)
              setArticleForm({ titre: '', description: '', contenu: '', category_id: '' })
            }}>
              <FiPlus /> Nouvel article
            </button>
          </div>

          {showArticleForm && (
            <div className="admin-form">
              <div className="form-group">
                <label>Titre</label>
                <input
                  type="text" name="titre"
                  value={articleForm.titre}
                  onChange={handleArticleChange}
                  placeholder="Titre de l'article"
                  required
                />
              </div>
              <div className="form-group">
                <label>Catégorie</label>
                <select
                  name="category_id"
                  value={articleForm.category_id}
                  onChange={handleArticleChange}
                >
                  <option value="">-- Choisir une catégorie --</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nom}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Description (courte)</label>
                <input
                  type="text" name="description"
                  value={articleForm.description}
                  onChange={handleArticleChange}
                  placeholder="Résumé de l'article"
                />
              </div>
              <div className="form-group">
                <label>Contenu</label>
                <textarea
                  name="contenu"
                  value={articleForm.contenu}
                  onChange={handleArticleChange}
                  placeholder="Contenu complet de l'article..."
                  rows={10}
                  required
                />
              </div>
              <div className="form-actions">
                <button className="btn-primary" onClick={handleSaveArticle}>
                  <FiSave /> {editingArticle ? 'Modifier' : 'Publier'}
                </button>
                <button className="btn-secondary" onClick={resetArticleForm}>
                  <FiX /> Annuler
                </button>
              </div>
            </div>
          )}

          <div className="admin-list">
            {articles.map(article => (
              <div key={article.id} className="admin-list-item">
                <div>
                  <strong>{article.titre}</strong>
                  <span className="admin-list-cat">
                    {article.categories?.nom || 'Sans catégorie'}
                  </span>
                </div>
                <div className="admin-actions">
                  <button onClick={() => handleEditArticle(article)}><FiEdit /></button>
                  <button onClick={() => handleDeleteArticle(article.id)} className="btn-danger-icon"><FiTrash2 /></button>
                </div>
              </div>
            ))}
            {articles.length === 0 && <p className="empty-small">Aucun article.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
