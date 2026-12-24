import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Star, Check } from 'lucide-react';
import { useCart, useToast } from '../context/AppContext';
import { swatch } from '../data/colors';
import './ProductCard.css';

const BADGES = { bestseller: 'Bestseller', new: 'New', premium: 'Premium' };

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { addToast } = useToast();
  const [liked,    setLiked]    = useState(false);
  const [adding,   setAdding]   = useState(false);
  const [imgError, setImgError] = useState(false);

  // Support both API shape (_id, productId) and local shape (id)
  const pid = product.productId || product.id;
  const url = `/product/${pid}`;

  const handleAddToCart = () => {
    setAdding(true);
    addItem(product, product.sizes?.[0] || 'M', product.colors?.[0] || 'Default');
    addToast(`${product.name} added to your bag`, 'success');
    setTimeout(() => setAdding(false), 600);
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;
  const colors = product.colors || [];
  const sizes  = product.sizes || [];

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link to={url} tabIndex={-1} aria-hidden="true">
          {!imgError ? (
            <img src={product.image} alt="" loading="lazy" onError={() => setImgError(true)}/>
          ) : (
            <span className="product-card-fallback">{product.name}</span>
          )}
        </Link>
        {product.badge === 'sale'
          ? <span className="badge badge-sale product-card-badge">Sale{discount ? ` −${discount}%` : ''}</span>
          : BADGES[product.badge] && <span className="badge product-card-badge">{BADGES[product.badge]}</span>}
        <button className={`product-card-like ${liked ? 'liked' : ''}`} onClick={() => setLiked(!liked)}
          aria-label={`Wishlist ${product.name}`} aria-pressed={liked}>
          <Heart size={18} fill={liked ? 'currentColor' : 'none'}/>
        </button>
        <button className="quick-add-btn" onClick={handleAddToCart} aria-label={`Quick add ${product.name}`}>
          {adding ? <Check size={18}/> : <ShoppingBag size={18}/>}
          <span>{adding ? 'Added' : 'Quick add'}</span>
        </button>
      </div>

      <Link to={url} className="product-card-body">
        <h3 className="product-card-name">{product.name}</h3>
        <p className="product-card-brand">{product.brand}</p>
        <p className="product-card-price-row">
          <span className={product.originalPrice ? 'price-now sale' : 'price-now'}>₹{product.price.toLocaleString('en-IN')}</span>
          {product.originalPrice && <s>₹{product.originalPrice.toLocaleString('en-IN')}</s>}
        </p>
        <p className="product-card-sizes">
          {sizes.slice(0, 5).join('  ')}{sizes.length > 5 && ` +${sizes.length - 5}`}
        </p>
        <div className="product-card-meta">
          <span className="product-card-colors">
            {colors.slice(0, 4).map(c => <span key={c} className="color-dot" title={c} style={{ background: swatch(c) }}/>)}
            {colors.length > 4 && <span>+{colors.length - 4}</span>}
          </span>
          <span className="product-card-rating">
            <Star size={14} fill="currentColor" strokeWidth={0}/>
            {product.rating?.toFixed ? product.rating.toFixed(1) : product.rating} ({product.numReviews ?? product.UserReviews ?? 0})
          </span>
        </div>
      </Link>
    </article>
  );
}
