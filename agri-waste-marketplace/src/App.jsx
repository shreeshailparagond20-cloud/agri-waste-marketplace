import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

const initialForm = {
  name: '',
  category: 'Crop Residue',
  quantity: '',
  price: '',
  location: '',
  farmer: '',
  phone: ''
}

const categoryOptions = [
  'Crop Residue',
  'Biomass',
  'Animal Waste',
  'Other'
]

function App() {
  const [page, setPage] = useState('home')
  const [listings, setListings] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  async function loadListings() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setListings(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadListings()
  }, [])

  function showToast(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 3500)
  }

  function navigate(destination) {
    setPage(destination)
    setFormOpen(false)
    setSearch('')
    setCategoryFilter('All')
    setMobileMenu(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const phoneDigits = form.phone.replace(/\D/g, '')

    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      showToast('Please enter a valid phone number.')
      return
    }

    if (Number(form.quantity) <= 0 || Number(form.price) < 0) {
      showToast('Please check the quantity and price.')
      return
    }

    setSaving(true)
    setError('')

    const newListing = {
      name: form.name.trim(),
      category: form.category,
      quantity: Number(form.quantity),
      price: Number(form.price),
      location: form.location.trim(),
      farmer: form.farmer.trim(),
      phone: form.phone.trim()
    }

    const { data, error } = await supabase
      .from('listings')
      .insert([newListing])
      .select()
      .single()

    setSaving(false)

    if (error) {
      setError(error.message)
      showToast('Could not publish. Please try again.')
      return
    }

    setListings(previous => [data, ...previous])
    setForm(initialForm)
    setFormOpen(false)
    setPage('marketplace')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast('Your listing has been published successfully!')
  }

  const filteredListings = useMemo(() => {
    return listings.filter(item => {
      const text = `${item.name} ${item.category} ${item.location} ${item.farmer}`.toLowerCase()
      const matchesSearch = text.includes(search.toLowerCase())
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter

      return matchesSearch && matchesCategory
    })
  }, [listings, search, categoryFilter])

  const totalWaste = listings.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  )

  const categoryStats = categoryOptions.map(category => ({
    name: category,
    count: listings.filter(item => item.category === category).length,
    quantity: listings
      .filter(item => item.category === category)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  }))

  function contactFarmer(phone) {
    if (!phone) {
      showToast('Contact number is unavailable.')
      return
    }

    let number = phone.replace(/\D/g, '')

    if (number.length === 10) number = '91' + number

    window.open(`https://wa.me/${number}`, '_blank', 'noopener,noreferrer')
  }

  function openSellForm() {
    setFormOpen(true)
    setMobileMenu(false)
  }

  return (
    <div className="app">
      <nav className="navbar">
        <button className="brand" onClick={() => navigate('home')}>
          <span className="brand-mark">A</span>
          <span>agri<span className="brand-light">waste</span></span>
        </button>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${mobileMenu ? 'nav-open' : ''}`}>
          <button className={page === 'home' ? 'nav-active' : ''} onClick={() => navigate('home')}>Home</button>
          <button className={page === 'marketplace' ? 'nav-active' : ''} onClick={() => navigate('marketplace')}>Marketplace</button>
          <button className={page === 'impact' ? 'nav-active' : ''} onClick={() => navigate('impact')}>Our Impact</button>
          <button className="nav-sell" onClick={openSellForm}>＋ List your waste</button>
        </div>
      </nav>

      {error && (
        <div className="error-message">
          <span>{error}</span>
          <button onClick={loadListings}>Try again</button>
        </div>
      )}

      {page === 'home' && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span /> A BETTER WAY TO REUSE</div>
              <h1>Waste less.<br /><em>Grow more.</em></h1>
              <p className="hero-description">
                Giving agricultural by-products a second life.
                Discover valuable resources, connect with farmers
                and help build a more circular agricultural future.
              </p>

              <div className="hero-actions">
                <button className="button-primary" onClick={() => navigate('marketplace')}>
                  Explore marketplace <span>↗</span>
                </button>
                <button className="button-secondary" onClick={openSellForm}>
                  I'm a farmer
                </button>
              </div>

              <div className="hero-note">
                <span>✓</span> Simple listings
                <span>✓</span> Direct connections
                <span>✓</span> Sustainable reuse
              </div>
            </div>

            <div className="hero-photo">
              <div className="photo-caption">
                <span className="caption-icon">✳</span>
                <div>
                  <strong>Every resource has value.</strong>
                  <small>Let's put it to good use.</small>
                </div>
              </div>
              <div className="photo-stamp">
                <span>GROW</span>
                <strong>GREEN</strong>
                <small>THINK CIRCULAR</small>
              </div>
            </div>
          </section>

          <section className="trust-bar">
            <div><strong>{listings.length}</strong><span>Community listings</span></div>
            <div><strong>{totalWaste.toLocaleString('en-IN')} <small>kg</small></strong><span>Waste listed</span></div>
            <div><strong>Direct</strong><span>Farmer connections</span></div>
            <div><strong>One goal</strong><span>A greener tomorrow</span></div>
          </section>

          <section className="section section-intro">
            <div className="section-heading">
              <span className="eyebrow">THE AGRIWASTE APPROACH</span>
              <h2>Turn what’s left over<br />into <em>something valuable.</em></h2>
              <p>A simple marketplace connecting agricultural resources with people who can use them.</p>
            </div>

            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-symbol symbol-yellow">01</div>
                <span className="feature-kicker">FOR FARMERS</span>
                <h3>Make waste worth something.</h3>
                <p>Publish your available agricultural materials and reach potential buyers directly.</p>
                <button className="text-link" onClick={openSellForm}>List your materials ↗</button>
              </article>

              <article className="feature-card feature-highlight">
                <div className="feature-symbol symbol-white">02</div>
                <span className="feature-kicker">FOR BUYERS</span>
                <h3>Find your next useful resource.</h3>
                <p>Browse crop residue, biomass and other materials for different reuse opportunities.</p>
                <button className="text-link" onClick={() => navigate('marketplace')}>Browse marketplace ↗</button>
              </article>

              <article className="feature-card">
                <div className="feature-symbol symbol-green">03</div>
                <span className="feature-kicker">FOR THE PLANET</span>
                <h3>Choose a more circular future.</h3>
                <p>Help create awareness about agricultural waste reuse and resource recovery.</p>
                <button className="text-link" onClick={() => navigate('impact')}>See our impact ↗</button>
              </article>
            </div>
          </section>

          <section className="process-section">
            <div className="section-heading">
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>Three steps. <em>One better cycle.</em></h2>
            </div>
            <div className="process-grid">
              <div className="process-item"><span>01</span><div className="process-icon">＋</div><h3>List</h3><p>Farmers add the material, quantity, price and location.</p></div>
              <div className="process-item"><span>02</span><div className="process-icon">⌕</div><h3>Discover</h3><p>Buyers search and explore available agricultural resources.</p></div>
              <div className="process-item"><span>03</span><div className="process-icon">↗</div><h3>Connect</h3><p>Buyers contact farmers directly to discuss the details.</p></div>
            </div>
          </section>

          <section className="closing-banner">
            <div>
              <span className="eyebrow">LET'S MAKE IT COUNT</span>
              <h2>Your leftover could be<br />someone else's resource.</h2>
            </div>
            <button className="button-light" onClick={() => navigate('marketplace')}>Explore resources ↗</button>
          </section>
        </>
      )}

      {page === 'marketplace' && (
        <main className="page-wrap">
          <div className="page-title-row">
            <div>
              <span className="eyebrow">DISCOVER & REUSE</span>
              <h1>Explore the <em>marketplace.</em></h1>
              <p>Find available agricultural materials from local farmers.</p>
            </div>
            <button className="button-primary" onClick={openSellForm}>＋ Add a listing</button>
          </div>

          <div className="market-controls">
            <input
              className="search-input"
              type="search"
              placeholder="Search material, category, farmer or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="refresh-button" onClick={loadListings}>↻ Refresh</button>
          </div>

          <div className="filter-row">
            {['All', ...categoryOptions].map(category => (
              <button
                key={category}
                className={`filter-chip ${categoryFilter === category ? 'filter-active' : ''}`}
                onClick={() => setCategoryFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="empty-state">Loading marketplace listings...</div>
          ) : filteredListings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⌕</div>
              <h3>No listings found</h3>
              <p>Try a different search or add the first listing in this category.</p>
              <button className="button-primary" onClick={openSellForm}>＋ Add a listing</button>
            </div>
          ) : (
            <div className="listing-grid">
              {filteredListings.map(item => (
                <article className="listing-card" key={item.id}>
                  <div className="listing-card-top">
                    <span className="listing-art">✳</span>
                    <span className="available-label"><i /> Available</span>
                  </div>
                  <span className="listing-category">{item.category}</span>
                  <h3>{item.name}</h3>
                  <div className="listing-price">₹{Number(item.price).toLocaleString('en-IN')} <small>/ kg</small></div>
                  <div className="listing-info">
                    <div><span>Quantity available</span><strong>{Number(item.quantity).toLocaleString('en-IN')} kg</strong></div>
                    <div><span>Location</span><strong>{item.location}</strong></div>
                    <div><span>Farmer</span><strong>{item.farmer}</strong></div>
                  </div>
                  <button className="contact-button" onClick={() => contactFarmer(item.phone)}>
                    Contact farmer <span>↗</span>
                  </button>
                </article>
              ))}
            </div>
          )}
          <p className="results-count">Showing {filteredListings.length} of {listings.length} listings</p>
        </main>
      )}

      {page === 'impact' && (
        <main className="page-wrap">
          <div className="page-title-row">
            <div>
              <span className="eyebrow">MEASURE THE MOVEMENT</span>
              <h1>Our collective <em>impact.</em></h1>
              <p>A live overview of agricultural materials listed on AgriWaste.</p>
            </div>
            <button className="refresh-button" onClick={loadListings}>↻ Refresh data</button>
          </div>

          {loading ? <div className="empty-state">Loading impact data...</div> : (
            <>
              <div className="impact-stat-grid">
                <div className="impact-stat"><span>Total listings</span><strong>{listings.length}</strong><small>Materials shared on the platform</small></div>
                <div className="impact-stat"><span>Waste listed</span><strong>{totalWaste.toLocaleString('en-IN')} <small>kg</small></strong><small>Combined listed quantity</small></div>
                <div className="impact-stat"><span>Categories</span><strong>{categoryStats.filter(item => item.count > 0).length}</strong><small>Types of materials listed</small></div>
              </div>

              <section className="analytics-panel">
                <div className="analytics-heading">
                  <div><span className="eyebrow">LISTING BREAKDOWN</span><h2>Materials by category</h2></div>
                  <span className="chart-legend"><i /> Number of listings</span>
                </div>
                {categoryStats.map(item => {
                  const max = Math.max(...categoryStats.map(stat => stat.count), 1)
                  return (
                    <div className="bar-row" key={item.name}>
                      <div className="bar-label"><span>{item.name}</span><strong>{item.count}</strong></div>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }} /></div>
                      <small>{item.quantity.toLocaleString('en-IN')} kg listed</small>
                    </div>
                  )
                })}
              </section>

              <div className="impact-note">
                <span>✳</span>
                <div><h3>Every listing is an opportunity.</h3><p>AgriWaste encourages the reuse of agricultural resources by helping farmers and potential buyers connect.</p></div>
              </div>
              <p className="data-disclaimer">Transparency note: These figures show materials listed on the platform. They do not represent verified sales, collection or reuse.</p>
            </>
          )}
        </main>
      )}

      {formOpen && (
        <div className="modal-backdrop" onClick={() => setFormOpen(false)}>
          <section className="listing-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setFormOpen(false)} aria-label="Close form">×</button>
            <span className="eyebrow">JOIN THE AGRIWASTE COMMUNITY</span>
            <h2>List your <em>materials.</em></h2>
            <p className="modal-description">Share a few details so interested buyers can contact you.</p>

            <form onSubmit={handleSubmit}>
              <label>Material name</label>
              <input required maxLength="70" placeholder="e.g. Rice straw" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />

              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {categoryOptions.map(category => <option key={category}>{category}</option>)}
              </select>

              <div className="form-two-col">
                <div><label>Quantity (kg)</label><input type="number" min="1" required placeholder="e.g. 500" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} /></div>
                <div><label>Price per kg (₹)</label><input type="number" min="0" step="0.01" required placeholder="e.g. 5" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
              </div>

              <label>Village / Location</label>
              <input required maxLength="100" placeholder="Village, district" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />

              <label>Farmer name</label>
              <input required maxLength="70" placeholder="Your full name" value={form.farmer} onChange={e => setForm({ ...form, farmer: e.target.value })} />

              <label>WhatsApp number</label>
              <input type="tel" required pattern="[0-9+ ]{10,16}" title="Enter a valid phone number" placeholder="10-digit mobile number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />

              <button className="button-primary submit-button" type="submit" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish listing ↗'}
              </button>
            </form>
          </section>
        </div>
      )}

      <footer className="footer">
        <div className="footer-top">
          <div><div className="footer-logo"><span className="brand-mark">A</span> agriwaste</div><p>Giving agricultural resources a second life through connection and reuse.</p></div>
          <div><strong>Explore</strong><button onClick={() => navigate('home')}>Home</button><button onClick={() => navigate('marketplace')}>Marketplace</button><button onClick={() => navigate('impact')}>Our impact</button></div>
          <div><strong>Get involved</strong><button onClick={openSellForm}>List your waste</button><button onClick={() => navigate('marketplace')}>Find resources</button></div>
        </div>
        <div className="footer-bottom"><span>© 2026 AgriWaste Marketplace · College project</span><span>Designed for a more circular future.</span></div>
      </footer>

      {toast && <div className="toast-message"><span>✓</span>{toast}</div>}
    </div>
  )
}

export default App