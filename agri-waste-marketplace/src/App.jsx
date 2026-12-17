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

  // Load listings from Supabase database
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

  // Add a new listing to Supabase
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
        <h2 onClick={() => navigate('home')}>
          🌱 AgriWaste
        </h2>

        <div className="nav-links">
          <button onClick={() => navigate('home')}>
            Home
          </button>

          <button onClick={() => navigate('marketplace')}>
            Marketplace
          </button>

          <button onClick={() => navigate('impact')}>
            Impact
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
          <button onClick={loadListings}>
            Retry
          </button>
        </div>
      )}

      {/* HOME PAGE */}
      {page === 'home' && (
        <>
          <section className="hero">
            <span className="tag">
              SUSTAINABLE AGRICULTURE
            </span>

            <h1>
              Turn Agricultural Waste
              <br />
              Into Wealth
            </h1>

            <p>
              Connect farmers with buyers.
              Reduce agricultural waste and build a greener future.
            </p>

            <button
              className="main-button"
              onClick={() => navigate('marketplace')}
            >
              Explore Marketplace →
            </button>

            <button
              className="secondary-button"
              onClick={() => setFormOpen(true)}
            >
              Sell Your Waste
            </button>
          </section>

          <section className="features">
            <h2>What We Offer</h2>

            <div className="cards">
              <div className="card">
                <div className="emoji">👨‍🌾</div>
                <h3>For Farmers</h3>
                <p>
                  Upload agricultural waste and connect with buyers.
                </p>
              </div>

              <div className="card">
                <div className="emoji">🛒</div>
                <h3>For Buyers</h3>
                <p>
                  Find agricultural waste for compost, animal feed
                  and other purposes.
                </p>
              </div>

              <div className="card">
                <div className="emoji">🌍</div>
                <h3>For Environment</h3>
                <p>
                  Encourage agricultural waste reuse and reduce
                  waste burning.
                </p>
              </div>
            </div>
          </section>
        </>
      )}

      {/* MARKETPLACE */}
      {page === 'marketplace' && (
        <section className="marketplace">

          <h1>Agricultural Waste Marketplace</h1>

          <p className="subtitle">
            Find agricultural waste available near you.
          </p>

          <input
            className="search-box"
            type="text"
            placeholder="Search waste name or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {loading ? (
            <p className="empty">Loading listings from database...</p>
          ) : (
            <>
              <div className="cards">
                {filteredListings.map(item => (
                  <div className="card listing-card" key={item.id}>

                    <div className="emoji">🌾</div>

                    <h3>{item.name}</h3>

                    <p>Category: {item.category}</p>
                    <p>Quantity: {item.quantity} kg</p>
                    <p>Price: ₹{item.price}/kg</p>
                    <p>Location: {item.location}</p>
                    <p>Farmer: {item.farmer}</p>

                    <button
                      onClick={() => contactFarmer(item.phone)}
                    >
                      Contact Farmer
                    </button>

                  </div>
                ))}
              </div>

              {filteredListings.length === 0 && (
                <p className="empty">
                  No agricultural waste listings found.
                  Be the first to add one!
                </p>
              )}
            </>
          )}

          <button
            className="secondary-button"
            onClick={() => setFormOpen(true)}
          >
            + Add New Listing
          </button>

          <button
            className="refresh-button"
            onClick={loadListings}
          >
            Refresh Listings
          </button>

        </section>
      )}

      {/* IMPACT DASHBOARD */}
      {page === 'impact' && (
        <section className="marketplace">

          <h1>Environmental Impact Dashboard</h1>

          <p className="subtitle">
            Explore agricultural waste listed on our platform.
          </p>

          {loading ? (
            <p className="empty">Loading impact data...</p>
          ) : (
            <div className="cards">

              <div className="card impact-card">
                <div className="emoji">📦</div>
                <h2>{listings.length}</h2>
                <p>Total Listings</p>
              </div>

              <div className="card impact-card">
                <div className="emoji">🌾</div>
                <h2>
                  {totalWaste.toLocaleString('en-IN')} kg
                </h2>
                <p>Total Waste Listed</p>
              </div>

              <div className="card impact-card">
                <div className="emoji">🌱</div>
                <h2>Reuse</h2>
                <p>Supporting Sustainable Agriculture</p>
              </div>

            </div>
          )}

          <p className="note">
            These figures represent waste listed, not verified
            waste successfully reused.
          </p>

        </section>
      )}

      {/* FARMER LISTING FORM */}
      {formOpen && (
        <div className="overlay">

          <div className="form-section">

            <button
              className="close-button"
              onClick={() => setFormOpen(false)}
            >
              ✕
            </button>

            <h2>Sell Agricultural Waste</h2>

            <p>Enter your agricultural waste details.</p>

            <form onSubmit={handleSubmit}>

              <input
                type="text"
                placeholder="Waste name"
                required
                value={form.name}
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />

              <select
                value={form.category}
                onChange={e =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                <option>Crop Residue</option>
                <option>Biomass</option>
                <option>Animal Waste</option>
                <option>Other</option>
              </select>

              <input
                type="number"
                min="1"
                placeholder="Quantity in kg"
                required
                value={form.quantity}
                onChange={e =>
                  setForm({ ...form, quantity: e.target.value })
                }
              />

              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Price per kg (₹)"
                required
                value={form.price}
                onChange={e =>
                  setForm({ ...form, price: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Your location"
                required
                value={form.location}
                onChange={e =>
                  setForm({ ...form, location: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Farmer name"
                required
                value={form.farmer}
                onChange={e =>
                  setForm({ ...form, farmer: e.target.value })
                }
              />

              <input
                type="tel"
                placeholder="WhatsApp number with country code"
                pattern="[0-9+ ]{10,16}"
                required
                value={form.phone}
                onChange={e =>
                  setForm({ ...form, phone: e.target.value })
                }
              />

              <button type="submit" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish Listing'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer>
        <h3>🌱 AgriWaste Marketplace</h3>
        <p>
          Turning agricultural waste into valuable resources.
        </p>
        <p>© 2026 AgriWaste. All rights reserved.</p>
      </footer>

    </div>
  )
}

export default App