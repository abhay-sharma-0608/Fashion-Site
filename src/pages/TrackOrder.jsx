import { useState } from 'react';
import { Link } from "react-router-dom";
import { Truck, CheckCircle, Clock, XCircle, Package } from 'lucide-react';
import { ordersAPI } from '../services/api';
import { useAuth } from '../context/AppContext';
import "./Cart.css";
import "./Checkout.css";
import "./Orders.css";
import './TrackOrder.css';

const STATUS_CONFIG = {
  placed:     { icon: <Clock size={28}/>,       color: 'var(--text-muted)',  label: 'Order Placed', bg: 'var(--bg-secondary)' },
  processing: { icon: <Package size={28}/>,     color: 'var(--warning)',     label: 'Processing',   bg: 'var(--warning-bg)' },
  shipped:    { icon: <Truck size={28}/>,        color: 'var(--info)',        label: 'Shipped',      bg: 'var(--info-bg)' },
  delivered:  { icon: <CheckCircle size={28}/>, color: 'var(--success)',     label: 'Delivered',    bg: 'var(--success-bg)' },
  cancelled:  { icon: <XCircle size={28}/>,     color: 'var(--error)',       label: 'Cancelled',    bg: 'var(--error-bg)' },
};

const TIMELINE = [
  { key: 'placed',     label: 'Order Placed',  desc: 'We received your order.' },
  { key: 'processing', label: 'Processing',    desc: 'Your order is being packed.' },
  { key: 'shipped',    label: 'Shipped',       desc: 'On the way to your address.' },
  { key: 'delivered',  label: 'Delivered',     desc: 'Package delivered successfully.' },
];
const STEP_MAP = { placed: 0, processing: 1, shipped: 2, delivered: 3 };

export default function TrackOrder() {
  const [query,    setQuery]    = useState('');
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [notFound, setNotFound] = useState(false);
  const { isAuthenticated } = useAuth();

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = query.trim().toUpperCase();
    if (!q) return;

    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      if (isAuthenticated) {
        // Search in user's own orders
        const data = await ordersAPI.getMyOrders({ limit: 100 });
        const found = data.orders.find(o => o.orderId.toUpperCase() === q);
        if (found) { setResult(found); }
        else { setNotFound(true); }
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const cfg  = result ? STATUS_CONFIG[result.status] : null;
  const step = result ? (STEP_MAP[result.status] ?? -1) : -1;

  const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <main className="page track-page">
      <div className="container">
        <h1 className="page-title">Track your order</h1>
        <p>Enter your order ID to see where it is.</p>

        <form className="track-form" onSubmit={handleSearch}>
          <input className="field" aria-label="Order ID" placeholder="For example DRP-20240410-0001" value={query} onChange={e => setQuery(e.target.value)}/>
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Searching' : 'Track order'}</button>
        </form>

        {!isAuthenticated && (
          <p>Please <Link to="/login" className="text-link">log in</Link> first. You can only track your own orders.</p>
        )}

        {notFound && (
          <div className="track-not-found" role="alert">
            <h2>Order not found</h2>
            <p>We couldn't find that order in your account. Check the ID and try again.</p>
          </div>
        )}

        {result && (
          <section className="track-result">
            <div className="track-status">
              <span style={{ color: cfg.color }}>{cfg.icon}</span>
              <div>
                <h2>{cfg.label}</h2>
                <p>{result.orderId}</p>
              </div>
            </div>

            {result.status !== 'cancelled' && (
              <ol className="timeline">
                {TIMELINE.map((t, i) => (
                  <li key={t.key} className={`${i <= step ? 'done' : ''} ${i === step ? 'current' : ''}`}>
                    {t.label}
                    <small>{i === step ? t.desc : i < step ? 'Completed' : 'Pending'}</small>
                  </li>
                ))}
              </ol>
            )}

            <div className="track-details">
              <div>
                <h3>Items</h3>
                {result.items.map((item, i) => (
                  <div key={i} className="line-item">
                    <img src={item.image} alt=""/>
                    <p>{item.name}<small>{item.color}, size {item.size}, qty {item.qty}</small></p>
                    <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <p className="summary-row total"><span>Total</span><span>₹{result.total.toLocaleString('en-IN')}</span></p>
              </div>
              <dl>
                {result.shipping && <><dt>Delivery address</dt><dd>{result.shipping.name}, {result.shipping.line1}, {result.shipping.city}, {result.shipping.state} {result.shipping.pincode}</dd></>}
                <dt>Payment</dt><dd>{result.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online payment'}</dd>
                {result.trackingNumber && <><dt>Tracking number</dt><dd>{result.trackingNumber}</dd></>}
                <dt>Order date</dt><dd>{date(result.createdAt)}</dd>
                {result.deliveredAt && <><dt>Delivered on</dt><dd>{date(result.deliveredAt)}</dd></>}
              </dl>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
