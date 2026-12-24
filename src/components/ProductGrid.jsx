import { useEffect, useState } from 'react';
import ProductCard from './ProductCard';

// Shows placeholders while loading, a retry when the store can't be reached, then the products.
export default function ProductGrid({ products, loading, failed, onRetry, placeholders = 4 }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!loading) { setSlow(false); return; }
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [loading]);

  if (loading) return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {slow && <p className="wake-note" role="status">The store is starting up. This can take up to a minute.</p>}
      {Array.from({ length: placeholders }, (_, i) => (
        <div key={i}><div className="skeleton-media"/><div className="skeleton-line"/><div className="skeleton-line short"/></div>
      ))}
    </div>
  );

  if (failed) return (
    <div className="no-results" role="alert">
      <p>We couldn't load these products. Check your connection and try again.</p>
      <button className="btn btn-outline" onClick={onRetry}>Try again</button>
    </div>
  );

  return (
    <div className="product-grid">
      {products.map(p => <ProductCard key={p._id || p.productId} product={p}/>)}
    </div>
  );
}
