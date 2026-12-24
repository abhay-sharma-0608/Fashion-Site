import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { productsAPI } from '../services/api';
import ProductGrid from "../components/ProductGrid";
import SearchBar from '../components/SearchBar';
import './CategoryPage.css';

const SORT_OPTIONS = [
  { value: 'popular',    label: 'Most Popular' },
  { value: 'newest',     label: 'Newest First' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
];
const BADGE_FILTERS = ['all', 'new', 'sale', 'premium', 'bestseller'];

export default function CategoryPage() {
  const { id } = useParams();
  const cat = CATEGORIES.find(c => c.id === id);

  const [products, setProducts]     = useState([]);
  const [failed, setFailed]         = useState(false);
  const [attempt, setAttempt]       = useState(0);
  const [loading, setLoading]       = useState(true);
  const [query,   setQuery]         = useState('');
  const [badge,   setBadge]         = useState('all');
  const [sort,    setSort]          = useState('popular');
  const [showFilters, setShowFilters] = useState(false);
  const [maxPrice, setMaxPrice]     = useState(10000);

  useEffect(() => {
    let stale = false; // ignore answers to an older filter choice
    setLoading(true); setFailed(false);
    const params = {
      category: id,
      limit: 60,
      sort,
      ...(badge !== 'all'  && { badge }),
      ...(maxPrice < 10000 && { maxPrice }),
    };
    productsAPI.getAll(params)
      .then(data => { if (!stale) setProducts(data.products || []); })
      .catch(() => { if (!stale) { setProducts([]); setFailed(true); } })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [id, badge, sort, maxPrice, attempt]);

  // Client-side search filter (instant)
  const filtered = query
    ? products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase())
      )
    : products;

  const clearAll = () => { setQuery(''); setBadge('all'); setSort('popular'); setMaxPrice(10000); };
  const hasFilters = query || badge !== 'all' || sort !== 'popular' || maxPrice < 10000;

  if (!cat) return (
    <main className="page container">
      <h1 className="page-title">Category not found</h1>
      <p style={{ margin: '12px 0 24px' }}>This collection doesn't exist.</p>
      <Link to="/#collections" className="btn btn-primary">See all collections</Link>
    </main>
  );

  const name = cat.label.toLowerCase();

  return (
    <main>
      <header className="cat-hero">
        <img src={cat.banner.replace('w=600', 'w=1200')} alt=""/>
        <div className="cat-hero-text">
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{cat.label}</span></nav>
          <h1>{cat.label}</h1>
          <p>{cat.description}</p>
        </div>
      </header>

      <div className="container cat-body">
        <div className="cat-toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder={`Search ${name}`}/>
          <div className="tag-row">
            {BADGE_FILTERS.map(f => (
              <button key={f} className={`tag ${badge === f ? 'active' : ''}`} aria-pressed={badge === f} onClick={() => setBadge(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div className="cat-toolbar-right">
            <button className={`tag ${showFilters ? 'active' : ''}`} aria-expanded={showFilters} onClick={() => setShowFilters(v => !v)}>
              <SlidersHorizontal size={16}/> Filters
            </button>
            <div className="cat-sort">
              <select value={sort} onChange={e => setSort(e.target.value)} className="sort-select" aria-label="Sort by">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            {hasFilters && <button className="tag" onClick={clearAll}><X size={16}/> Clear</button>}
          </div>
        </div>

        {showFilters && (
          <div className="cat-filters-panel animate-fadeIn">
            <div className="filter-group">
              <label htmlFor="max-price"><span>Maximum price</span><span>₹{maxPrice.toLocaleString('en-IN')}</span></label>
              <input id="max-price" type="range" min={0} max={10000} step={100}
                value={maxPrice}
                onChange={e => setMaxPrice(+e.target.value)}
                className="price-slider"
              />
            </div>
          </div>
        )}

        <p className="cat-results-count" role="status">
          {loading ? 'Loading products' : failed ? '' : `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`}
        </p>

        {!loading && !failed && filtered.length === 0 ? (
          <div className="no-results">
            <p>No {name} match your filters.</p>
            <button className="btn btn-outline" onClick={clearAll}>Clear all filters</button>
          </div>
        ) : (
          <ProductGrid products={filtered} loading={loading} failed={failed} onRetry={() => setAttempt(a => a + 1)} placeholders={8}/>
        )}
      </div>
    </main>
  );
}
