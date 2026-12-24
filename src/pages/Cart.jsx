import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from "lucide-react";
import { useCart, useToast } from '../context/AppContext';
import './Cart.css';

export default function Cart() {
  const { items, removeItem, updateQty, subtotal, shipping, total } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();

  return (
    <main className="page container">
      <header className="cart-header">
        <h1 className="page-title">Shopping bag</h1>
        {items.length > 0 && <span>{items.length} {items.length === 1 ? 'item' : 'items'}</span>}
      </header>

      {items.length === 0 ? (
        <div className="empty-state">
          <p>Your bag is empty. Anything you add will be saved here.</p>
          <Link to="/" className="btn btn-primary">Start shopping</Link>
        </div>
      ) : (
        <div className="cart-body">
          <div>
            {items.map(item => {
              const p = item.product;
              const url = `/product/${p.productId || p.id}`;
              const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : null;
              return (
                <article key={item.key} className="cart-item">
                  <Link to={url} tabIndex={-1} aria-hidden="true"><img src={p.image} alt=""/></Link>
                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <div>
                        <Link to={url} className="cart-item-name">{p.name}</Link>
                        <p>{p.brand}</p>
                        <p>{item.color}, size {item.size}</p>
                      </div>
                      <button className="icon-btn" aria-label={`Remove ${p.name}`} onClick={() => { removeItem(item.key); addToast('Item removed', 'info'); }}>
                        <Trash2 size={18}/>
                      </button>
                    </div>
                    <div className="cart-item-bottom">
                      <div className="cart-qty-ctrl" role="group" aria-label={`Quantity of ${p.name}`}>
                        <button aria-label="One less" onClick={() => updateQty(item.key, item.qty - 1)} disabled={item.qty <= 1}><Minus size={16}/></button>
                        <span aria-live="polite">{item.qty}</span>
                        <button aria-label="One more" onClick={() => updateQty(item.key, item.qty + 1)}><Plus size={16}/></button>
                      </div>
                      <p className="cart-item-price">
                        ₹{(p.price * item.qty).toLocaleString('en-IN')}
                        {discount && <small>{discount}% off</small>}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="summary" aria-label="Order summary">
            <h2>Order summary</h2>
            <p className="summary-row"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></p>
            <p className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></p>
            {shipping > 0 && <p className="summary-note">Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for free shipping.</p>}
            <p className="summary-row total"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></p>
            <p className="summary-note">You can add a coupon code at checkout.</p>
            <button className="btn btn-primary btn-block" onClick={() => navigate('/checkout')}>Proceed to checkout</button>
            <Link to="/" className="text-link">Continue shopping</Link>
            <p className="summary-note">Secure checkout and 30-day returns.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
