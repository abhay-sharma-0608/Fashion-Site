import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { CATEGORIES } from "../data/products";
import ProductGrid from "../components/ProductGrid";
import './SearchPage.css';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed]   = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    setLoading(true); setFailed(false);
    productsAPI.getAll({ search: query, limit: 40 })
      .then(data => setResults(data.products || []))
      .catch(() => { setResults([]); setFailed(true); })
      .finally(() => setLoading(false));
  }, [query, attempt]);

  const empty = !loading && !failed && results.length === 0;

  return (
    <main className="page container search-page">
      <h1 className="page-title">{query ? `Results for “${query}”` : 'Search'}</h1>
      <p className="search-count" role="status">
        {loading ? 'Searching' : failed ? '' : `${results.length} ${results.length === 1 ? 'product' : 'products'} found`}
      </p>
      {empty ? (
        <div className="no-results">
          <p>Try a different word, or browse a collection.</p>
          <div className="tag-row">
            {CATEGORIES.map(c => <Link key={c.id} to={`/category/${c.id}`} className="tag">{c.label}</Link>)}
          </div>
        </div>
      ) : (
        <ProductGrid products={results} loading={loading} failed={failed} onRetry={() => setAttempt(a => a + 1)} placeholders={8}/>
      )}
    </main>
  );
}
