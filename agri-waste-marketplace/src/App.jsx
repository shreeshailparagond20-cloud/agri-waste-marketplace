import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

function App() {
  const [page, setPage] = useState('home')
  const [listings, setListings] = useState([])
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    category: 'Crop Residue',
    quantity: '',
    price: '',
    location: '',
    farmer: '',
    phone: ''
  })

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

  function navigate(destination) {
    setPage(destination)
    setFormOpen(false)
    setSearch('')
    window.scrollTo(0, 0)
  }

  async function handleSubmit(e) {
    e.preventDefault()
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
      alert('Could not publish listing. Please check your database connection.')
      return
    }

    setListings(previous => [data, ...previous])

    setForm({
      name: '',
      category: 'Crop Residue',
      quantity: '',
      price: '',
      location: '',
      farmer: '',
      phone: ''
    })

    setFormOpen(false)
    setPage('marketplace')
    window.scrollTo(0, 0)

    alert('Agricultural waste listing added successfully!')
  }

  const filteredListings = listings.filter(item =>
    `${item.name} ${item.category} ${item.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const totalWaste = listings.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  )

  function contactFarmer(phone) {
    if (!phone) {
      alert('Contact number is unavailable.')
      return
    }

    let number = phone.replace(/\D/g, '')

    if (number.length === 10) {
      number = '91' + number
    }

    window.open(`https://wa.me/${number}`, '_blank')
  }

  return (
    <div className="app">

      {/* NAVIGATION */}
      <nav className="navbar">
        <button className="brand" onClick={() => navigate('home')}>
          <span className="brand-icon">🌱</span>
          <span>Agri<span>Waste</span></span>
        </button>

        <div className="nav-links">
          <button
            className={page === 'home' ? 'nav-active' : ''}
            onClick={() => navigate('home')}
          >
            Home
          </button>

          <button
            className={page === 'marketplace' ? 'nav-active' : ''}
            onClick={() => navigate('marketplace')}
          >
            Marketplace
          </button>

          <button
            className={page === 'impact' ? 'nav-active' : ''}
            onClick={() => navigate('impact')}
          >
            Our Impact
          </button>

          <button
            className="sell-button"
            onClick={() => setFormOpen(true)}
          >
            + Sell Waste
          </button>
        </div>
      </nav>

      {/* DATABASE ERROR */}
      {error && (
        <div className="error-message">
          Database message: {error}
          <button onClick={loadListings}>Retry</button>
        </div>
      )}

      {/* HOME PAGE */}
      {page === 'home' && (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="hero-tag">
                <span>🌿</span> SMARTER FARMING. GREENER FUTURE.
              </div>

              <h1>
                Don't Waste It.
                <br />
                <span>Reuse It.</span>
                <br />
                Grow More.
              </h1>

              <p>
                Turning agricultural waste into valuable resources.
                Connect farmers with buyers and give every
                by-product a second life.
              </p>

              <div className="hero-actions">
                <button
                  className="main-button"
                  onClick={() => navigate('marketplace')}
                >
                  Explore Marketplace <span>→</span>
                </button>

                <button
                  className="hero-outline-button"
                  onClick={() => setFormOpen(true)}
                >
                  Sell Your Waste
                </button>
              </div>

              <div className="hero-trust">
                <span>✓ Easy to use</span>
                <span>✓ Direct farmer contact</span>
                <span>✓ Sustainable future</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-card">
                <div className="hero-image-label">
                  <span className="image-label-icon">🌾</span>
                  <div>
                    <strong>Waste has value.</strong>
                    <small>Let's make it useful.</small>
                  </div>
                </div>
              </div>

              <div className="floating-card floating-top">
                <span>♻️</span>
                <div>
                  <strong>Reuse resources</strong>
                  <small>Build a circular economy</small>
                </div>
              </div>

              <div className="floating-card floating-bottom">
                <span>🌱</span>
                <div>
                  <strong>Grow sustainably</strong>
                  <small>Better for everyone</small>
                </div>
              </div>
            </div>
          </section>

          {/* LIVE STATS */}
          <section className="stats-strip">
            <div className="stat-item">
              <span className="stat-icon">📦</span>
              <div>
                <h2>{listings.length}</h2>
                <p>Waste Listings</p>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon">🌾</span>
              <div>
                <h2>{totalWaste.toLocaleString('en-IN')} kg</h2>
                <p>Waste Listed</p>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon">🤝</span>
              <div>
                <h2>Direct</h2>
                <p>Farmer Connections</p>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon">🌍</span>
              <div>
                <h2>Green</h2>
                <p>Our Mission</p>
              </div>
            </div>
          </section>

          {/* FEATURES */}
          <section className="features section-space">
            <div className="section-heading">
              <span className="section-tag">WHY AGRIWASTE?</span>
              <h2>One platform. Many possibilities.</h2>
              <p>
                We bring farmers, buyers and sustainable ideas together
                to make agricultural waste useful.
              </p>
            </div>

            <div className="cards feature-grid">
              <div className="card feature-card">
                <div className="feature-icon farmer-icon">👨‍🌾</div>
                <span className="feature-number">01 / FARMERS</span>
                <h3>Earn from your waste</h3>
                <p>
                  List leftover agricultural materials and connect
                  directly with people who need them.
                </p>
                <button
                  className="text-button"
                  onClick={() => setFormOpen(true)}
                >
                  Start selling <span>→</span>
                </button>
              </div>

              <div className="card feature-card">
                <div className="feature-icon buyer-icon">🛒</div>
                <span className="feature-number">02 / BUYERS</span>
                <h3>Find useful resources</h3>
                <p>
                  Discover crop residue, biomass and other materials
                  for compost, animal feed and more.
                </p>
                <button
                  className="text-button"
                  onClick={() => navigate('marketplace')}
                >
                  Explore listings <span>→</span>
                </button>
              </div>

              <div className="card feature-card">
                <div className="feature-icon nature-icon">🌍</div>
                <span className="feature-number">03 / PLANET</span>
                <h3>Support a greener future</h3>
                <p>
                  Encourage reuse of agricultural resources and
                  help reduce unnecessary waste.
                </p>
                <button
                  className="text-button"
                  onClick={() => navigate('impact')}
                >
                  View our impact <span>→</span>
                </button>
              </div>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section className="how-section">
            <div className="section-heading">
              <span className="section-tag">SIMPLE PROCESS</span>
              <h2>How AgriWaste works</h2>
              <p>Three simple steps to turn waste into opportunity.</p>
            </div>

            <div className="steps-grid">
              <div className="step">
                <div className="step-icon">📝</div>
                <span className="step-number">STEP 01</span>
                <h3>List your waste</h3>
                <p>Farmers add material, quantity, price and location.</p>
              </div>

              <div className="step-connector">→</div>

              <div className="step">
                <div className="step-icon">🔎</div>
                <span className="step-number">STEP 02</span>
                <h3>Discover resources</h3>
                <p>Buyers browse listings and find useful materials.</p>
              </div>

              <div className="step-connector">→</div>

              <div className="step">
                <div className="step-icon">🤝</div>
                <span className="step-number">STEP 03</span>
                <h3>Connect directly</h3>
                <p>Contact farmers through WhatsApp to discuss a purchase.</p>
              </div>
            </div>
          </section>

          {/* CALL TO ACTION */}
          <section className="cta-section">
            <div>
              <span className="section-tag">BE PART OF THE CHANGE</span>
              <h2>Give agricultural waste a second life.</h2>
              <p>Start connecting with your local agricultural community.</p>
            </div>

            <div className="cta-actions">
              <button
                className="cta-light-button"
                onClick={() => navigate('marketplace')}
              >
                Explore Marketplace →
              </button>

              <button
                className="cta-outline-button"
                onClick={() => setFormOpen(true)}
              >
                List Your Waste
              </button>
            </div>
          </section>
        </>
      )}

      {/* MARKETPLACE */}
      {page === 'marketplace' && (
        <section className="marketplace page-section">
          <div className="page-heading">
            <span className="section-tag">DISCOVER RESOURCES</span>
            <h1>Agricultural Waste Marketplace</h1>
            <p>Find useful agricultural materials and connect with farmers.</p>
          </div>

          <div className="market-tools">
            <input
              className="search-box"
              type="text"
              placeholder="🔍  Search waste name, category or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <button className="refresh-button" onClick={loadListings}>
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <p className="empty">Loading listings from database...</p>
          ) : (
            <>
              <div className="cards listing-grid">
                {filteredListings.map(item => (
                  <div className="card listing-card" key={item.id}>
                    <div className="listing-top">
                      <div className="listing-icon">🌾</div>
                      <span className="available-badge">Available</span>
                    </div>

                    <span className="listing-category">{item.category}</span>
                    <h3>{item.name}</h3>

                    <div className="listing-details">
                      <p><span>📦 Quantity</span><strong>{item.quantity} kg</strong></p>
                      <p><span>💰 Price</span><strong>₹{item.price}/kg</strong></p>
                      <p><span>📍 Location</span><strong>{item.location}</strong></p>
                      <p><span>👨‍🌾 Farmer</span><strong>{item.farmer}</strong></p>
                    </div>

                    <button
                      className="contact-button"
                      onClick={() => contactFarmer(item.phone)}
                    >
                      Contact Farmer on WhatsApp →
                    </button>
                  </div>
                ))}
              </div>

              {filteredListings.length === 0 && (
                <div className="empty-state">
                  <div>🌱</div>
                  <h3>No listings found</h3>
                  <p>Try another search or be the first to add a listing.</p>
                  <button onClick={() => setFormOpen(true)}>
                    + Add New Listing
                  </button>
                </div>
              )}
            </>
          )}

          <div className="market-bottom">
            <button
              className="main-button"
              onClick={() => setFormOpen(true)}
            >
              + Add New Listing
            </button>
          </div>
        </section>
      )}

      {/* IMPACT DASHBOARD */}
      {page === 'impact' && (
        <section className="marketplace page-section">
          <div className="page-heading">
            <span className="section-tag">OUR CONTRIBUTION</span>
            <h1>Environmental Impact</h1>
            <p>See the agricultural resources listed on AgriWaste.</p>
          </div>

          {loading ? (
            <p className="empty">Loading impact data...</p>
          ) : (
            <div className="cards impact-grid">
              <div className="card impact-card">
                <div className="feature-icon farmer-icon">📦</div>
                <h2>{listings.length}</h2>
                <p>Total Listings</p>
                <small>Materials listed on the platform</small>
              </div>

              <div className="card impact-card">
                <div className="feature-icon nature-icon">🌾</div>
                <h2>{totalWaste.toLocaleString('en-IN')} kg</h2>
                <p>Total Waste Listed</p>
                <small>Combined quantity of all listings</small>
              </div>

              <div className="card impact-card">
                <div className="feature-icon buyer-icon">♻️</div>
                <h2>Reuse</h2>
                <p>Our Mission</p>
                <small>Supporting a circular agricultural economy</small>
              </div>
            </div>
          )}

          <div className="impact-message">
            <span>🌱</span>
            <div>
              <h3>Small steps create a greener future.</h3>
              <p>
                Every listing is an opportunity to find a useful purpose
                for agricultural materials.
              </p>
            </div>
          </div>

          <p className="note">
            These figures represent waste listed, not verified waste
            successfully sold or reused.
          </p>
        </section>
      )}

      {/* FARMER LISTING FORM */}
      {formOpen && (
        <div className="overlay" onClick={() => setFormOpen(false)}>
          <div className="form-section" onClick={e => e.stopPropagation()}>
            <button
              className="close-button"
              onClick={() => setFormOpen(false)}
            >
              ✕
            </button>

            <span className="section-tag">JOIN THE MARKETPLACE</span>
            <h2>Sell Agricultural Waste</h2>
            <p>Share your material details with potential buyers.</p>

            <form onSubmit={handleSubmit}>
              <label>Waste name</label>
              <input
                type="text"
                placeholder="Example: Rice Straw"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                <option>Crop Residue</option>
                <option>Biomass</option>
                <option>Animal Waste</option>
                <option>Other</option>
              </select>

              <label>Quantity (kg)</label>
              <input
                type="number"
                min="1"
                placeholder="Enter quantity"
                required
                value={form.quantity}
                onChange={e => setForm({ ...form, quantity: e.target.value })}
              />

              <label>Price per kg (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter price"
                required
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
              />

              <label>Your location</label>
              <input
                type="text"
                placeholder="Village, district"
                required
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
              />

              <label>Farmer name</label>
              <input
                type="text"
                placeholder="Enter your name"
                required
                value={form.farmer}
                onChange={e => setForm({ ...form, farmer: e.target.value })}
              />

              <label>WhatsApp number</label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                pattern="[0-9+ ]{10,16}"
                required
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />

              <button type="submit" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish Listing →'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <h2>🌱 AgriWaste</h2>
            <p>
              Turning agricultural waste into valuable resources
              for a more sustainable tomorrow.
            </p>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>
            <button onClick={() => navigate('home')}>Home</button>
            <button onClick={() => navigate('marketplace')}>Marketplace</button>
            <button onClick={() => navigate('impact')}>Our Impact</button>
          </div>

          <div className="footer-links">
            <h3>Get involved</h3>
            <button onClick={() => setFormOpen(true)}>Sell Waste</button>
            <button onClick={() => navigate('marketplace')}>Find Resources</button>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 AgriWaste Marketplace. College Project.</p>
          <p>🌿 Building a sustainable future together.</p>
        </div>
      </footer>

    </div>
  )
}

export default App