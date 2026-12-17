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

const categories = ['Crop Residue', 'Biomass', 'Animal Waste', 'Other']

function App() {
  const [page, setPage] = useState('home')
  const [listings, setListings] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [form, setForm] = useState(initialForm)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  async function loadListings() {
    setLoading(true)
    setError('')
    const { data, error: fetchError } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) setError(fetchError.message)
    else setListings(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadListings()
  }, [])

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }

  function navigate(nextPage) {
    setPage(nextPage)
    setFormOpen(false)
    setMobileMenu(false)
    setSearch('')
    setCategory('All')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openForm() {
    setFormOpen(true)
    setMobileMenu(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const digits = form.phone.replace(/\D/g, '')

    if (digits.length < 10 || digits.length > 13) {
      notify('Please enter a valid phone number.')
      return
    }
    if (Number(form.quantity) <= 0 || Number(form.price) < 0) {
      notify('Please check the quantity and price.')
      return
    }

    setSaving(true)
    const newListing = {
      name: form.name.trim(),
      category: form.category,
      quantity: Number(form.quantity),
      price: Number(form.price),
      location: form.location.trim(),
      farmer: form.farmer.trim(),
      phone: form.phone.trim()
    }

    const { data, error: insertError } = await supabase
      .from('listings')
      .insert([newListing])
      .select()
      .single()

    setSaving(false)

    if (insertError) {
      setError(insertError.message)
      notify('Your listing could not be published. Please try again.')
      return
    }

    setListings(current => [data, ...current])
    setForm(initialForm)
    setFormOpen(false)
    setPage('marketplace')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    notify('Your material is now listed on AgriCycle.')
  }

  const filteredListings = useMemo(() => {
    const term = search.toLowerCase().trim()
    return listings.filter(item => {
      const searchable = `${item.name || ''} ${item.category || ''} ${item.location || ''} ${item.farmer || ''}`.toLowerCase()
      return searchable.includes(term) && (category === 'All' || item.category === category)
    })
  }, [listings, search, category])

  const totalWaste = listings.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  const activeCategories = categories.map(name => ({
    name,
    count: listings.filter(item => item.category === name).length,
    quantity: listings.filter(item => item.category === name)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  }))
  const maxCategoryCount = Math.max(...activeCategories.map(item => item.count), 1)

  function contactFarmer(phone) {
    if (!phone) {
      notify('Contact number is unavailable.')
      return
    }
    let number = phone.replace(/\D/g, '')
    if (number.length === 10) number = `91${number}`
    window.open(`https://wa.me/${number}`, '_blank', 'noopener,noreferrer')
  }

  const formatNumber = value => Number(value || 0).toLocaleString('en-IN')

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> A CIRCULAR FUTURE STARTS WITH WHAT WE REUSE</div>

      <header className="navbar">
        <button className="brand" onClick={() => navigate('home')} aria-label="AgriCycle home">
          <span className="brand-symbol"><span>↗</span></span>
          <span className="brand-name">agri<span>cycle</span><small>AGRICULTURAL REUSE NETWORK</small></span>
        </button>

        <button className="menu-toggle" onClick={() => setMobileMenu(value => !value)} aria-label="Toggle menu">
          {mobileMenu ? '×' : '☰'}
        </button>

        <nav className={`nav-links ${mobileMenu ? 'nav-open' : ''}`}>
          <button className={page === 'home' ? 'nav-current' : ''} onClick={() => navigate('home')}>Home</button>
          <button className={page === 'marketplace' ? 'nav-current' : ''} onClick={() => navigate('marketplace')}>Marketplace</button>
          <button className={page === 'impact' ? 'nav-current' : ''} onClick={() => navigate('impact')}>Our impact</button>
          <button className="nav-cta" onClick={openForm}>List a resource <span>↗</span></button>
        </nav>
      </header>

      {error && <div className="error-banner"><span>{error}</span><button onClick={loadListings}>Retry</button></div>}

      {page === 'home' && (
        <>
          <main>
            <section className="hero">
              <div className="hero-content">
                <div className="eyebrow"><span /> THE NEXT LIFE OF AGRICULTURE</div>
                <h1>Nothing goes<br />to <em>waste.</em></h1>
                <p className="hero-lede">A new cycle for agricultural resources. Discover useful materials, connect directly with farmers, and turn what’s left behind into something valuable.</p>
                <div className="hero-buttons">
                  <button className="btn btn-dark" onClick={() => navigate('marketplace')}>Explore the marketplace <span>↗</span></button>
                  <button className="btn btn-outline" onClick={openForm}>I'm a farmer <span>＋</span></button>
                </div>
                <div className="hero-proof"><span>01</span> LOCAL RESOURCES <i /> <span>02</span> DIRECT CONNECTIONS <i /> <span>03</span> BETTER REUSE</div>
              </div>
              <div className="hero-visual">
                <div className="hero-image" role="img" aria-label="Sunlit green agricultural fields" />
                <div className="image-index">FIELD NOTES <b> / 001</b></div>
                <div className="image-card"><span className="image-card-icon">↗</span><div><b>Every resource has a next chapter.</b><small>Let's make it happen, together.</small></div></div>
                <div className="round-seal"><span>RETHINK</span><b>REUSE</b><span>REGENERATE</span></div>
              </div>
              <div className="hero-side-label">AGRICULTURE · RESOURCES · COMMUNITY</div>
            </section>

            <section className="metric-ribbon">
              <div className="metric-intro"><span className="eyebrow">THE NETWORK, SO FAR</span><p>Small actions.<br /><em>Meaningful change.</em></p></div>
              <div className="metric"><strong>{formatNumber(listings.length)}</strong><span>COMMUNITY LISTINGS</span></div>
              <div className="metric"><strong>{formatNumber(totalWaste)}<small> kg</small></strong><span>MATERIALS LISTED</span></div>
              <div className="metric"><strong>Direct</strong><span>FARMER CONNECTIONS</span></div>
            </section>

            <section className="intro-section">
              <div className="section-kicker">01 / A BETTER SYSTEM</div>
              <div className="intro-layout">
                <h2>Waste is only<br />waste <em>without a<br />next purpose.</em></h2>
                <div className="intro-copy"><p>AgriCycle brings agricultural material owners and potential users into one simple space. What one person has left over may be exactly what another person needs.</p><button className="underlined-link" onClick={() => navigate('marketplace')}>Discover available resources <span>↗</span></button></div>
              </div>
              <div className="editorial-image-row">
                <div className="editorial-photo photo-straw"><span>01 — CROP RESIDUE</span></div>
                <div className="editorial-note"><span className="note-mark">“</span><p>Make the most of what the land gives us.</p><small>A MORE CIRCULAR AGRICULTURAL ECONOMY</small></div>
                <div className="editorial-photo photo-field"><span>02 — BIOMASS</span></div>
              </div>
            </section>

            <section className="path-section">
              <div className="section-kicker light-kicker">02 / HOW AGRICYCLE WORKS</div>
              <div className="path-heading"><h2>A simple path<br />to <em>better use.</em></h2><p>From available material to a meaningful connection. Three steps bring the cycle to life.</p></div>
              <div className="steps">
                <article><span className="step-number">01</span><div className="step-icon">＋</div><h3>Share</h3><p>Farmers list agricultural materials with quantity, price and location.</p><small>MAKE RESOURCES VISIBLE</small></article>
                <article><span className="step-number">02</span><div className="step-icon">⌕</div><h3>Discover</h3><p>Potential buyers explore materials and find resources that fit their needs.</p><small>FIND A NEW PURPOSE</small></article>
                <article><span className="step-number">03</span><div className="step-icon">↗</div><h3>Connect</h3><p>Buyers contact farmers directly to discuss availability and collection.</p><small>START A CONVERSATION</small></article>
              </div>
            </section>

            <section className="closing-section">
              <div><span className="eyebrow">THE CYCLE STARTS HERE</span><h2>Give resources<br />a <em>second life.</em></h2></div>
              <button className="btn btn-cream" onClick={() => navigate('marketplace')}>Explore AgriCycle <span>↗</span></button>
              <span className="closing-watermark">AC</span>
            </section>
          </main>
        </>
      )}

      {page === 'marketplace' && (
        <main className="inner-page">
          <div className="page-hero">
            <div><span className="eyebrow">THE RESOURCE EXCHANGE / 01</span><h1>Find value in<br /><em>what remains.</em></h1><p>Explore agricultural materials shared by farmers and connect directly with their owners.</p></div>
            <div className="page-counter"><strong>{formatNumber(listings.length)}</strong><span>RESOURCES<br />SHARED</span></div>
          </div>
          <div className="market-toolbar">
            <label className="search-box"><span>⌕</span><input type="search" placeholder="Search material, farmer or location..." value={search} onChange={event => setSearch(event.target.value)} /></label>
            <button className="refresh-btn" onClick={loadListings}>↻ Refresh</button>
          </div>
          <div className="filter-line">{['All', ...categories].map(item => <button key={item} className={category === item ? 'filter-selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>

          {loading ? <div className="empty-state"><span className="loader" />Loading resources...</div> : filteredListings.length === 0 ? (
            <div className="empty-state"><span className="empty-symbol">＋</span><h3>No resources found.</h3><p>Try another search, or be the first to share a resource.</p><button className="btn btn-dark" onClick={openForm}>List a resource ↗</button></div>
          ) : (
            <div className="resource-grid">
              {filteredListings.map((item, index) => (
                <article className="resource-card" key={item.id}>
                  <div className={`resource-art art-${index % 4}`}><span className="art-number">RESOURCE / {String(index + 1).padStart(2, '0')}</span><span className="art-symbol">{item.category === 'Animal Waste' ? '✳' : item.category === 'Biomass' ? '⌁' : '〰'}</span><span className="availability"><i /> AVAILABLE</span></div>
                  <div className="resource-body"><div className="resource-meta"><span>{item.category || 'Other'}</span><span>AGRICYCLE NETWORK</span></div><h3>{item.name}</h3><div className="resource-price">₹{formatNumber(item.price)} <small>/ kg</small></div>
                    <div className="resource-details"><div><span>QUANTITY</span><b>{formatNumber(item.quantity)} kg</b></div><div><span>LOCATION</span><b>{item.location}</b></div><div><span>FARMER</span><b>{item.farmer}</b></div></div>
                    <button className="contact-btn" onClick={() => contactFarmer(item.phone)}>Contact farmer on WhatsApp <span>↗</span></button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="results-line">SHOWING {filteredListings.length} OF {listings.length} LISTINGS</div>
        </main>
      )}

      {page === 'impact' && (
        <main className="inner-page impact-page">
          <div className="page-hero"><div><span className="eyebrow">THE NETWORK / MEASURED</span><h1>Progress in<br /><em>every resource.</em></h1><p>A live view of materials currently listed by the AgriCycle community.</p></div><button className="refresh-btn" onClick={loadListings}>↻ Refresh data</button></div>
          {loading ? <div className="empty-state">Loading impact data...</div> : <>
            <div className="impact-overview">
              <article className="impact-main"><span>TOTAL MATERIALS LISTED</span><strong>{formatNumber(totalWaste)}<small> kg</small></strong><p>Combined quantity shared by the community.</p><div className="impact-orbit">AC</div></article>
              <article><span>COMMUNITY LISTINGS</span><strong>{formatNumber(listings.length)}</strong><p>Resources published on the platform.</p></article>
              <article><span>ACTIVE CATEGORIES</span><strong>{activeCategories.filter(item => item.count > 0).length}</strong><p>Types of agricultural materials listed.</p></article>
            </div>
            <section className="breakdown-panel"><div className="breakdown-heading"><div><span className="eyebrow">DATA / 01</span><h2>What's being shared.</h2></div><span className="breakdown-label">LISTINGS BY CATEGORY</span></div>
              {activeCategories.map(item => <div className="breakdown-row" key={item.name}><div className="breakdown-name"><b>{item.name}</b><span>{item.count} listings</span></div><div className="breakdown-track"><div style={{ width: `${(item.count / maxCategoryCount) * 100}%` }} /></div><strong>{formatNumber(item.quantity)} <small>kg</small></strong></div>)}
            </section>
            <div className="transparency-note"><span>i</span><div><b>Honest numbers. Clear purpose.</b><p>These figures represent materials listed on AgriCycle. They do not indicate verified sales, collection or reuse.</p></div></div>
          </>}
        </main>
      )}

      <footer className="footer">
        <div className="footer-main"><div className="footer-brand"><div className="brand footer-brand-mark"><span className="brand-symbol"><span>↗</span></span><span className="brand-name">agri<span>cycle</span><small>AGRICULTURAL REUSE NETWORK</small></span></div><p>Giving agricultural resources a second life through better connections and reuse.</p></div>
          <div className="footer-column"><b>EXPLORE</b><button onClick={() => navigate('home')}>Home</button><button onClick={() => navigate('marketplace')}>Marketplace</button><button onClick={() => navigate('impact')}>Our impact</button></div>
          <div className="footer-column"><b>TAKE PART</b><button onClick={openForm}>List a resource</button><button onClick={() => navigate('marketplace')}>Find materials</button></div>
        </div>
        <div className="footer-bottom"><span>© 2026 AGRICYCLE · COLLEGE PROJECT</span><span>GROW A BETTER CYCLE. <b>↗</b></span></div>
      </footer>

      {formOpen && <div className="modal-backdrop" onClick={() => setFormOpen(false)}><section className="listing-modal" onClick={event => event.stopPropagation()}>
        <button className="modal-close" onClick={() => setFormOpen(false)} aria-label="Close">×</button>
        <span className="eyebrow">JOIN THE RESOURCE NETWORK</span><h2>List a <em>resource.</em></h2><p>Tell potential buyers what you have available. They can contact you directly.</p>
        <form onSubmit={handleSubmit}>
          <label>Material name</label><input required maxLength="70" placeholder="e.g. Rice straw" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
          <label>Category</label><select value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}>{categories.map(item => <option key={item}>{item}</option>)}</select>
          <div className="form-pair"><div><label>Quantity (kg)</label><input type="number" min="1" required placeholder="500" value={form.quantity} onChange={event => setForm({ ...form, quantity: event.target.value })} /></div><div><label>Price per kg (₹)</label><input type="number" min="0" step="0.01" required placeholder="5" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} /></div></div>
          <label>Village / location</label><input required maxLength="100" placeholder="Village, district" value={form.location} onChange={event => setForm({ ...form, location: event.target.value })} />
          <label>Farmer name</label><input required maxLength="70" placeholder="Your full name" value={form.farmer} onChange={event => setForm({ ...form, farmer: event.target.value })} />
          <label>WhatsApp number</label><input type="tel" required pattern="[0-9+ ]{10,16}" title="Enter a valid phone number" placeholder="10-digit mobile number" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} />
          <button className="btn btn-dark form-submit" type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish resource ↗'}</button>
        </form>
      </section></div>}
      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>
  )
}

export default App