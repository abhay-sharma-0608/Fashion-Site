import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, Package, MapPin, Menu, X, ChevronDown, User, LogOut } from 'lucide-react';
import { useCart, useAuth } from '../context/AppContext';
import { CATEGORIES } from '../data/products';
import './Navbar.css';

const thumb = (url) => url.replace(/w=\d+/, 'w=300');

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navRef   = useRef(null);

  const [scrolled,    setScrolled]    = useState(false);
  const [open,        setOpen]        = useState(null); // 'menu' | 'shop' | 'search' | 'account'
  const [searchQuery, setSearchQuery] = useState('');

  const toggle = (name) => setOpen(o => (o === name ? null : name));
  const close  = () => setOpen(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(close, [location]);

  // Escape closes any menu; a click elsewhere closes the dropdowns
  useEffect(() => {
    const onKey  = (e) => { if (e.key === 'Escape') close(); };
    const onDown = (e) => {
      if (!navRef.current?.contains(e.target)) setOpen(o => (o === 'shop' || o === 'account' ? null : o));
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, []);

  // The page behind the phone menu should not scroll
  useEffect(() => {
    document.body.style.overflow = open === 'menu' ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      close(); setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    close();
    await logout();
    navigate('/');
  };

  const linkClass = (active) => `nav-link ${active ? 'active' : ''}`;

  return (
    <>
      <header ref={navRef} className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner">
          <div className="nav-left">
            <button className="nav-icon-btn mobile-menu-btn" onClick={() => toggle('menu')}
              aria-label={open === 'menu' ? 'Close menu' : 'Open menu'} aria-expanded={open === 'menu'}>
              {open === 'menu' ? <X size={22}/> : <Menu size={22}/>}
            </button>
            <Link to="/" className="brand-logo">DRAPE</Link>
          </div>

          <nav className="nav-center" aria-label="Main">
            <div className="nav-dropdown-wrap">
              <button className={linkClass(location.pathname.startsWith('/category'))} aria-expanded={open === 'shop'} onClick={() => toggle('shop')}>
                Shop <ChevronDown size={16} className={`chevron ${open === 'shop' ? 'open' : ''}`}/>
              </button>
              {open === 'shop' && (
                <div className="nav-dropdown">
                  <div className="dropdown-grid">
                    {CATEGORIES.map(cat => (
                      <Link key={cat.id} to={`/category/${cat.id}`} className="shop-item">
                        <img src={thumb(cat.banner)} alt=""/>
                        <span>{cat.label}</span>
                        <small>{cat.description}</small>
                      </Link>
                    ))}
                  </div>
                  <p className="dropdown-footer"><Link to="/#collections" className="text-link">View all collections</Link></p>
                </div>
              )}
            </div>
            <Link to="/orders" className={linkClass(location.pathname === '/orders')}>Orders</Link>
            <Link to="/track"  className={linkClass(location.pathname === '/track')}>Track order</Link>
          </nav>

          <div className="nav-right">
            <button className="nav-icon-btn" onClick={() => toggle('search')} aria-label="Search" aria-expanded={open === 'search'}>
              <Search size={21} strokeWidth={1.7}/>
            </button>
            <Link to="/track" className="nav-icon-btn nav-track-icon" aria-label="Track order"><MapPin size={21} strokeWidth={1.7}/></Link>

            {isAuthenticated ? (
              <div className="nav-dropdown-wrap">
                <button className="nav-icon-btn" aria-label="Account" aria-expanded={open === 'account'} onClick={() => toggle('account')}>
                  <User size={21} strokeWidth={1.7}/>
                </button>
                {open === 'account' && (
                  <div className="nav-dropdown nav-account-dropdown">
                    <div className="account-who">
                      <p>{user?.name}</p>
                      <p>{user?.email}</p>
                    </div>
                    <Link to="/orders" className="account-item"><Package size={18}/> My orders</Link>
                    <button className="account-item" onClick={handleLogout}><LogOut size={18}/> Log out</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="nav-icon-btn" aria-label="Log in"><User size={21} strokeWidth={1.7}/></Link>
            )}

            <Link to="/cart" className="nav-icon-btn" aria-label={`Cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}>
              <ShoppingBag size={21} strokeWidth={1.7}/>
              {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
            </Link>
          </div>
        </div>

        {open === 'search' && (
          <div className="nav-search-bar">
            <form onSubmit={handleSearch} className="nav-search-form" role="search">
              <input autoFocus type="search" placeholder="Search for tees, jeans, shirts" aria-label="Search products"
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="nav-search-input"/>
              <button type="submit" className="btn btn-primary">Search</button>
            </form>
          </div>
        )}
      </header>

      {open === 'menu' && (
        <nav className="mobile-menu" aria-label="Menu">
          {CATEGORIES.map(cat => (
            <Link key={cat.id} to={`/category/${cat.id}`} className="mobile-link big">{cat.label}</Link>
          ))}
          <div className="mobile-divider"/>
          {isAuthenticated ? (
            <>
              <Link to="/orders" className="mobile-link"><Package size={20}/> My orders</Link>
              <button className="mobile-link" onClick={handleLogout}><LogOut size={20}/> Log out</button>
            </>
          ) : (
            <Link to="/login" className="mobile-link"><User size={20}/> Log in or register</Link>
          )}
          <Link to="/track" className="mobile-link"><MapPin size={20}/> Track order</Link>
          <Link to="/cart"  className="mobile-link"><ShoppingBag size={20}/> Cart{totalItems > 0 && ` (${totalItems})`}</Link>
        </nav>
      )}
    </>
  );
}
