import '../Styles/header.css'
import { useContext, useState,useEffect } from 'react'
import { useNavigate, NavLink, useSearchParams, useLocation } from 'react-router-dom'
import { AuthContext } from '../AuthContext' // adjust path if different

const Header = () => {
  const [search, setSearch] = useState('')
  const [searchMessage, setSearchMessage] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showSearchOverlay, setShowSearchOverlay] = useState(false)
  const [category, setCategory] = useState('All')
  const [searchParams, setSearchParams] = useSearchParams()

  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthed, loadingAuth, logout } = useContext(AuthContext)
 const [cartCount, setCartCount] = useState(0);

useEffect(() => {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  setCartCount(cart.length);
}, []);
  const next = encodeURIComponent((location.pathname + location.search) || '/')

  const searchHandler = () => {
    if (!search?.trim()) return

    const params = new URLSearchParams(searchParams)
    params.set('search', search.trim())

    if (category && category !== 'All') params.set('category', category)
    else params.delete('category')

    setSearchParams(params, { replace: true })
    navigate(`/product?${params.toString()}`)
    setShowSearchOverlay(false)
    setTimeout(() => {
      window.scrollTo({ top: 200, behavior: 'smooth' })
    }, 100)
  }
 
  const clearSearch = () => {
    const params = new URLSearchParams(searchParams)
    params.delete('search')
    params.delete('category')
    setSearchParams(params)
    setSearch('')
    setSearchMessage(false)
    setShowSearchOverlay(false)
  }

  const handleClick = () => {
    if (loadingAuth) return
    if (isAuthed) navigate('/profile')
    else navigate(`/auth?mode=login&next=${next}`)
  }

  return (
    <>
      {/* Top Promotional Bar */}
      <div className="top-promo-bar">
        <span className="promo-text">FREE Shipping | Easy Return | 100% Refund</span>
      </div>

      {/* Search Bar Section */}
      <div className="search-bar-container">
        <div className="search-input-wrapper">
  <input
    type="text"
    placeholder="Search by Product Name..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    onKeyDown={(e) => e.key === 'Enter' && searchHandler()}
    aria-label="Search products"
  />

  {/* Cancel (X) button - only show when search is not empty */}
  {search && (
    <button
      type="button"
      className="cancel-button"
      onClick={clearSearch}
      aria-label="Clear search"
    >
      ✖
    </button>
  )}

  <button
    className="search-button"
    onClick={searchHandler}
    aria-label="Search"
  >
    <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#fff">
      <path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z"/>
    </svg>
  </button>
</div>

        <div className="header-contact-icons">
          <div className="nav-mail-phone">
         <a href='mailto:' className="header-contact-icon-mail">
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#ffd700"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z"/></svg>
        </a>
         <a className="header-contact-icon-phone"> 
          <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#ffd700"><path d="M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-19-67 67ZM241-600Zm358 358Z"/></svg>
        </a>
        </div>
                {/* Right: Utility Icons */}
        <div className="nav-cart-profile">
          
          {/* Profile/Login Icon */}
          <div onClick={handleClick} aria-label="Account" className='profile-area'>
            <svg xmlns="http://www.w3.org/2000/svg" height="28px" width="28px" viewBox="0 0 24 24" fill="#d4af37">
  <circle cx="12" cy="12" r="10" stroke="#800020" strokeWidth="2" fill="none"/>
  <circle cx="12" cy="9" r="3" fill="#800020"/>
  <path d="M6 18c0-2.2 2.7-4 6-4s6 1.8 6 4" fill="#800020"/>
</svg>

          </div>
          
          {/* Cart Icon */}
          <NavLink to={'/cart'} style={{ textDecoration: 'none' }}>
            <div className="cart-area">
<svg xmlns="http://www.w3.org/2000/svg" height="28px" width="28px" viewBox="0 0 24 24" fill="#800020">
  <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 
           0c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16 
           14l.84-2h8.99c.75 0 1.41-.41 1.75-1.03l3.58-6.49A.996.996 
           0 0 0 21.5 3H5.21l-.94-2H1v2h2l3.6 
           7.59-1.35 2.45C4.52 14.37 5.48 16 7 
           16h12v-2H7.42c-.14 0-.25-.11-.26-.24z"/>
</svg>
                    {cartCount > 0 ? (<span className="cart-badge">({cartCount})</span>):(<span>(0)</span>)}

            </div>
          </NavLink>
        </div>
        </div>
      </div>

      <nav className="main-nav">
        {/* Left: Sidebar Toggle and Logo */}
        <div className="nav-left">
          {/* Hamburger menu for mobile */}
          <div
            className="side-bar-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSidebarOpen(true)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 -960 960 960" width="28px" fill="#d4af37">
              <path d="M120-680v-80h720v80H120Zm0 480v-80h720v80H120Zm0-240v-80h720v80H120Z"/>
            </svg>
          </div>
          {/* Logo */}
          <div className="header-topic">
            <img src="/Virudhugal_banner.jpg" alt="Virudhugal Logo" className='static-virudhugal-logo'/>
          </div>
        </div>

        {/* Center: Main Navigation Links (hidden on mobile) */}
        <div className="nav-center">
          <ul className="nav-links">
            <li><NavLink to="/trophies">Trophies</NavLink></li>
            <li><NavLink to="/divine-items">Medals</NavLink></li>
            <li><NavLink to="/corporate-gifts">Shields</NavLink></li>
            <li><NavLink to="/showrooms">Certificates</NavLink></li>
            <li><NavLink to="/bulk-orders">About us</NavLink></li>
          </ul>
        </div>


      </nav>

      {/* Sidebar */}
      <div className={`sidebar-panel${sidebarOpen ? ' open' : ''}`}>
        <button className="close-btn" onClick={() => setSidebarOpen(false)} aria-label="Close menu">x</button>
        <div className="sidebar-links-container">
          <NavLink to="/" onClick={() => setSidebarOpen(false)}>
            <div>Home</div>
          </NavLink>
<ul className="nav-inside-sidebar">
            <li><NavLink to="/trophies">Trophies</NavLink></li>
            <li><NavLink to="/divine-items">Medals</NavLink></li>
            <li><NavLink to="/corporate-gifts">Shields</NavLink></li>
            <li><NavLink to="/showrooms">Certificates</NavLink></li>
            <li><NavLink to="/bulk-orders">About us</NavLink></li>
          </ul>
        </div>
        {isAuthed ? (
          <button
            onClick={() => {
              logout?.()
              setSidebarOpen(false)
              navigate('/')
            }}
            className='login-sidebar'
          >
            Logout
          </button>
        ) : (
          <button
            onClick={() => {
              navigate(`/auth?mode=login&next=${next}`)
              setSidebarOpen(false)
            }}
            className='login-sidebar'
          >
            Login / Sign up
          </button>
        )}
      </div>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
    </>
  )
}

export default Header