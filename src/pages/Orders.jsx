import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { ordersAPI } from '../services/api';
import { useToast } from '../context/AppContext';
import './Cart.css';
import './Checkout.css';
import './Orders.css';

const STATUS_STEPS = {
  placed:     ['Order Placed', 'Processing', 'Shipped', 'Delivered'],
  processing: ['Order Placed', 'Processing', 'Shipped', 'Delivered'],
  shipped:    ['Order Placed', 'Processing', 'Shipped', 'Delivered'],
  delivered:  ['Order Placed', 'Processing', 'Shipped', 'Delivered'],
  cancelled:  ['Order Placed', 'Cancelled'],
};
const STEP_INDEX = { placed: 0, processing: 1, shipped: 2, delivered: 3, cancelled: 1 };

function OrderTimeline({ status }) {
  const steps = STATUS_STEPS[status] || STATUS_STEPS.placed;
  const current = STEP_INDEX[status] ?? 0;
  return (
    <ol className="timeline">
      {steps.map((step, i) => (
        <li key={step} className={`${i <= current ? "done" : ""} ${i === current ? "current" : ""} ${status === "cancelled" && i === 1 ? "cancelled" : ""}`}>{step}</li>
      ))}
    </ol>
  );
}

function OrderCard({ order, onCancel }) {
  const [expanded, setExpanded] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { addToast } = useToast();

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    try {
      await ordersAPI.cancel(order._id, 'Cancelled by user');
      addToast('Order cancelled.', 'success');
      onCancel(order._id);
    } catch (err) {
      addToast(err.message, 'error');
    } finally { setCancelling(false); }
  };

  const canCancel = ['placed', 'processing'].includes(order.status);

  const date = (d, month) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month, year: 'numeric' });

  return (
    <article className="order-card">
      <div className="order-head">
        <button className="order-toggle" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
          <span>
            <strong>{order.orderId}</strong>
            <span className={`status status-${order.status}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
            <small>{date(order.createdAt, 'short')}, {order.paymentMethod === 'cod' ? 'cash on delivery' : 'paid online'}, {order.items.length} {order.items.length === 1 ? 'item' : 'items'}</small>
          </span>
          <span className="order-total">₹{order.total.toLocaleString('en-IN')}</span>
          {expanded ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
        </button>
        {canCancel && (
          <button className="order-cancel-btn" onClick={handleCancel} disabled={cancelling}>{cancelling ? 'Cancelling' : 'Cancel order'}</button>
        )}
      </div>
      {expanded && (
        <div className="order-body animate-fadeIn">
          <OrderTimeline status={order.status} />
          {order.items.map((item, i) => (
            <div key={i} className="line-item">
              <img src={item.image} alt=""/>
              <p>{item.name}<small>{item.brand}</small><small>{item.color}, size {item.size}, qty {item.qty}</small></p>
              <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
            </div>
          ))}
          {order.shipping && <p><MapPin size={18}/> {order.shipping.name}, {order.shipping.line1}, {order.shipping.city} {order.shipping.pincode}</p>}
          {order.trackingNumber && <p>Tracking number: {order.trackingNumber}</p>}
          {order.status === 'delivered' && order.deliveredAt && <p>Delivered on {date(order.deliveredAt, 'long')}</p>}
        </div>
      )}
    </article>
  );
}

export default function Orders() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filter, setFilter]   = useState('all');

  useEffect(() => {
    ordersAPI.getMyOrders({ limit: 50 })
      .then(data => setOrders(data.orders))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = (id) => setOrders(prev => prev.map(o => o._id === id ? { ...o, status: 'cancelled' } : o));

  const statuses = ['all','placed','processing','shipped','delivered','cancelled'];
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <main className="page container orders-page">
      <header className="orders-header">
        <div>
          <h1 className="page-title">My orders</h1>
          {!loading && !error && <p>{orders.length} {orders.length === 1 ? 'order' : 'orders'} placed</p>}
        </div>
        <Link to="/track" className="text-link">Track an order</Link>
      </header>

      {loading && <p className="orders-header" role="status" style={{ marginTop: 28 }}>Loading your orders</p>}
      {error   && <p className="orders-error" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="tag-row">
            {statuses.map(s => (
              <button key={s} className={`tag ${filter === s ? 'active' : ''}`} aria-pressed={filter === s} onClick={() => setFilter(s)}>
                {s === 'all' ? 'All orders' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <p>{orders.length === 0 ? "You haven't placed an order yet." : `No ${filter} orders.`}</p>
              <Link to="/" className="btn btn-primary">Start shopping</Link>
            </div>
          ) : (
            filtered.map(order => <OrderCard key={order._id} order={order} onCancel={handleCancel}/>)
          )}
        </>
      )}
    </main>
  );
}
