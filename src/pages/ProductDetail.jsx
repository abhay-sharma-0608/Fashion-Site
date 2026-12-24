import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Check, Truck, RotateCcw, Shield } from 'lucide-react';
import { productsAPI } from '../services/api';
import { useCart, useToast, useAuth } from '../context/AppContext';
import ProductGrid from "../components/ProductGrid";
import Stars from "../components/Stars";
import { CATEGORIES } from "../data/products";
import { swatch } from "../data/colors";
import SizeGuideModal from '../components/SizeGuideModal';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { addToast } = useToast();
  const { isAuthenticated } = useAuth();

  const [product, setProduct]             = useState(null);
  const [related, setRelated]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [selectedSize,  setSelectedSize]  = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImg,     setActiveImg]     = useState(0);
  const [brokenImg,     setBrokenImg]     = useState(null);
  const [liked,         setLiked]         = useState(false);
  const [added,         setAdded]         = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [review,        setReview]        = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setProduct(null);
    productsAPI.getById(id)
      .then(data => { setProduct(data.product); setActiveImg(0); setSelectedSize(''); setSelectedColor(''); })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));

    productsAPI.getRelated(id)
      .then(data => setRelated(data.products || []))
      .catch(() => setRelated([]));
  }, [id]);

  if (loading) return (
    <main className="container pd-page pd-loading" aria-busy="true" aria-label="Loading product">
      <div className="pd-grid"><div className="skeleton-media"/><div><div className="skeleton-line"/><div className="skeleton-line short"/></div></div>
    </main>
  );

  if (!product) return (
    <main className="page container">
      <h1 className="page-title">Product not found</h1>
      <p style={{ margin: '12px 0 24px' }}>It may have sold out, or the store couldn't be reached.</p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>Back to home</button>
    </main>
  );

  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : null;
  const images   = product.images?.length ? product.images : [product.image];

  const handleAddToCart = () => {
    if (!selectedSize)  { addToast('Please select a size', 'error'); return; }
    if (!selectedColor) { addToast('Please select a color', 'error'); return; }
    addItem(product, selectedSize, selectedColor);
    addToast(`${product.name} added to your bag`, 'success');
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { addToast('Please login to write a review', 'error'); navigate('/login'); return; }
    if (!review.comment.trim()) { addToast('Please write a comment', 'error'); return; }
    setSubmittingReview(true);
    try {
      await productsAPI.addReview(product._id, { rating: review.rating, comment: review.comment });
      addToast('Review submitted!', 'success');
      setReview({ rating: 5, comment: '' });
      const updated = await productsAPI.getById(id);
      setProduct(updated.product);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const category = CATEGORIES.find(c => c.id === product.category)?.label || product.category;
  const reviews  = product.userReviews || [];

  return (
    <main className="pd-page container">
      {sizeGuideOpen && (
        <SizeGuideModal
          onClose={() => setSizeGuideOpen(false)}
          onSelectSize={(size) => setSelectedSize(size)}
          productSizes={product.sizes}
        />
      )}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span>
        <Link to={`/category/${product.category}`}>{category}</Link><span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="pd-grid">
        <div className={`pd-images ${images.length > 1 ? '' : 'single'}`}>
          <div className="pd-main-image">
            {brokenImg === images[activeImg]
              ? <span className="product-card-fallback">{product.name}</span>
              : <img src={images[activeImg]} alt={product.name} onError={() => setBrokenImg(images[activeImg])}/>}
            {discount && <span className="badge badge-sale">−{discount}%</span>}
          </div>
          {images.length > 1 && (
            <div className="pd-thumbs">
              {images.map((img, i) => (
                <button key={i} className={`pd-thumb ${i === activeImg ? 'active' : ''}`} onClick={() => setActiveImg(i)}
                  aria-label={`Show photo ${i + 1} of ${images.length}`} aria-current={i === activeImg}>
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pd-info">
          <p className="pd-brand">{product.brand}</p>
          <h1 className="pd-name">{product.name}</h1>
          <div className="pd-rating-row">
            <Stars rating={product.rating}/>
            <span>{product.rating?.toFixed(1)} ({product.numReviews} {product.numReviews === 1 ? 'review' : 'reviews'})</span>
          </div>
          <p className="pd-price-row">
            <span>₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice && <s>₹{product.originalPrice.toLocaleString('en-IN')}</s>}
            {discount && <em>{discount}% off</em>}
          </p>
          <p className="pd-description">{product.description}</p>
          {product.material && <p className="pd-material">Material: {product.material}</p>}

          <div className="pd-option-group" role="group" aria-label="Color">
            <p className="pd-option-label"><strong>Color{selectedColor && `: ${selectedColor}`}</strong></p>
            <div className="pd-options">
              {(product.colors || []).map(c => (
                <button key={c} className={`pd-chip ${selectedColor === c ? 'active' : ''}`} aria-pressed={selectedColor === c} onClick={() => setSelectedColor(c)}>
                  <span className="color-dot" style={{ background: swatch(c) }}/>{c}
                </button>
              ))}
            </div>
          </div>

          <div className="pd-option-group" role="group" aria-label="Size">
            <p className="pd-option-label">
              <strong>Size{selectedSize && `: ${selectedSize}`}</strong>
              <button className="text-link" onClick={() => setSizeGuideOpen(true)}>Size guide</button>
            </p>
            <div className="pd-options">
              {(product.sizes || []).map(s => (
                <button key={s} className={`pd-chip ${selectedSize === s ? 'active' : ''}`} aria-pressed={selectedSize === s} onClick={() => setSelectedSize(s)}>{s}</button>
              ))}
            </div>
          </div>

          <div className="pd-cta">
            <button className="btn btn-primary" onClick={handleAddToCart} disabled={product.stock === 0}>
              {added ? <><Check size={20}/> Added to cart</> : <><ShoppingBag size={20}/> {product.stock === 0 ? 'Out of stock' : 'Add to cart'}</>}
            </button>
            <button className={`btn pd-wishlist-btn ${liked ? 'liked' : ''}`} onClick={() => setLiked(v => !v)} aria-label="Wishlist" aria-pressed={liked}>
              <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <p className={`pd-stock ${product.stock > 10 ? '' : product.stock > 0 ? 'low' : 'out'}`}>
            {product.stock > 10 ? 'In stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of stock'}
          </p>
          <ul className="pd-trust">
            <li><Truck size={18}/> Free shipping over ₹999</li>
            <li><RotateCcw size={18}/> 30-day easy returns</li>
            <li><Shield size={18}/> Secure payment</li>
          </ul>
        </div>
      </div>

      <section className="pd-section pd-review-grid">
        <div>
          <h2>Customer reviews</h2>
          {reviews.length === 0 && <p>No written reviews yet.</p>}
          {reviews.map((r, i) => (
            <article key={i} className="pd-review">
              <div className="pd-review-top">
                <strong>{r.name}</strong>
                <Stars rating={r.rating}/>
                <time>{new Date(r.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</time>
              </div>
              <p>{r.comment}</p>
            </article>
          ))}
        </div>
        <form onSubmit={handleSubmitReview} className="pd-review-form">
          <h2 style={{ marginBottom: 0 }}>Write a review</h2>
          <div className="star-select" role="group" aria-label="Your rating">
            {[1,2,3,4,5].map(s => (
              <button type="button" key={s} aria-label={`${s} ${s === 1 ? 'star' : 'stars'}`} aria-pressed={review.rating === s} onClick={() => setReview(r => ({ ...r, rating: s }))}>
                <Star size={24} fill={s <= review.rating ? 'currentColor' : 'none'}/>
              </button>
            ))}
          </div>
          <textarea
            placeholder="How does it fit and feel?"
            aria-label="Your review"
            value={review.comment}
            onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
            rows={4}
            className="field"
          />
          <button type="submit" className="btn btn-primary" disabled={submittingReview}>
            {submittingReview ? 'Submitting' : 'Submit review'}
          </button>
        </form>
      </section>

      {related.length > 0 && (
        <section className="pd-section">
          <h2>You may also like</h2>
          <ProductGrid products={related}/>
        </section>
      )}
    </main>
  );
}
