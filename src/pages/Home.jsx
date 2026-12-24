import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Truck, RotateCcw, Wallet, Shield } from 'lucide-react';
import { CATEGORIES, HERO_SLIDES } from '../data/products';
import { productsAPI } from '../services/api';
import ProductGrid from '../components/ProductGrid';
import SearchBar from '../components/SearchBar';
import './Home.css';

function HeroSlider() {
  const [active, setActive] = useState(0);
  const count = HERO_SLIDES.length;
  const slide = HERO_SLIDES[active];

  return (
    <section className="hero" aria-label="Featured collections">
      <div className="hero-media">
        {HERO_SLIDES.map((s, i) => (
          <img key={s.id} src={s.image} alt="" className={i === active ? 'active' : ''} loading={i === 0 ? 'eager' : 'lazy'}/>
        ))}
      </div>
      <div className="hero-panel">
        <div className="hero-text" aria-live="polite">
          <h1>{slide.title} {slide.subtitle}</h1>
          <p>{slide.description}</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to={`/category/${slide.category}`}>{slide.cta}</Link>
            <a className="btn btn-outline" href="#collections">All collections</a>
          </div>
        </div>
        <div className="hero-controls">
          <div className="hero-dots">
            {HERO_SLIDES.map((s, i) => (
              <button key={s.id} className={i === active ? 'active' : ''} onClick={() => setActive(i)}
                aria-label={`Show ${s.title} ${s.subtitle}`} aria-current={i === active}/>
            ))}
          </div>
          <button className="hero-arrow" aria-label="Previous collection" onClick={() => setActive((active - 1 + count) % count)}><ChevronLeft size={22}/></button>
          <button className="hero-arrow" aria-label="Next collection" onClick={() => setActive((active + 1) % count)}><ChevronRight size={22}/></button>
        </div>
      </div>
    </section>
  );
}

function CategoryBanners() {
  return (
    <section id="collections" className="cat-tiles" aria-label="Collections">
      {CATEGORIES.map(cat => (
        <Link key={cat.id} to={`/category/${cat.id}`} className="cat-tile">
          <img src={cat.banner} alt="" loading="lazy"/>
          <h2>{cat.label}</h2>
        </Link>
      ))}
    </section>
  );
}

const PROMISES = [
  { icon: Truck,     text: 'Free shipping on orders above ₹999' },
  { icon: RotateCcw, text: '30-day easy returns' },
  { icon: Wallet,    text: 'Cash on delivery available' },
  { icon: Shield,    text: 'Secure payment' },
];

function PromoBanner() {
  return (
    <ul className="promises container">
      {PROMISES.map(({ icon: Icon, text }) => <li key={text}><Icon size={20} strokeWidth={1.6}/> {text}</li>)}
    </ul>
  );
}

// Fetches products from the API for a given category
function ProductSection({ categoryId }) {
  const [query,    setQuery]    = useState('');
  const [filter,   setFilter]   = useState('all');
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [failed,   setFailed]   = useState(false);
  const cat  = CATEGORIES.find(c => c.id === categoryId);
  const name = cat.label.toLowerCase();
  const FILTERS = ['all', 'new', 'sale', 'premium', 'bestseller'];

  const load = useCallback(() => {
    setLoading(true); setFailed(false);
    productsAPI.getAll({ category: categoryId, limit: 8 })
      .then(data => setProducts(data.products || []))
      .catch(() => { setProducts([]); setFailed(true); })
      .finally(() => setLoading(false));
  }, [categoryId]);

  useEffect(load, [load]);

  const visible = products.filter(p => {
    const matchSearch = !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase());
    const matchFilter = filter === 'all' || p.badge === filter;
    return matchSearch && matchFilter;
  });

  return (
    <section className="product-section container">
      <div className="section-head">
        <div>
          <h2 className="section-title">{cat.label}</h2>
          <p>{cat.description}</p>
        </div>
        <Link to={`/category/${categoryId}`} className="text-link">View all {name}</Link>
      </div>
      <div className="section-toolbar">
        <SearchBar value={query} onChange={setQuery} placeholder={`Search ${name}`}/>
        <div className="tag-row">
          {FILTERS.map(f => (
            <button key={f} className={`tag ${filter === f ? 'active' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      {!loading && !failed && visible.length === 0 ? (
        <div className="no-results">
          <p>No {name} found{query ? ` matching "${query}"` : ''}.</p>
          <button className="btn btn-outline" onClick={() => { setQuery(''); setFilter('all'); }}>Clear filters</button>
        </div>
      ) : (
        <ProductGrid products={visible.slice(0, 4)} loading={loading} failed={failed} onRetry={load}/>
      )}
    </section>
  );
}

export default function Home() {
  return (
    <main className="home-page">
      <HeroSlider/>
      <PromoBanner/>
      <CategoryBanners/>
      {['tshirts', 'shirts', 'jeans', 'trousers'].map(cat => (
        <ProductSection key={cat} categoryId={cat}/>
      ))}
    </main>
  );
}
