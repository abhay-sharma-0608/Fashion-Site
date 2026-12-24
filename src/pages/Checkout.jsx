import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart, useAuth, useToast } from '../context/AppContext';
import { ordersAPI, paymentAPI, couponsAPI } from '../services/api';
import { CreditCard, Wallet, Check } from "lucide-react";
import "./Cart.css";
import "./Checkout.css";

const STEPS = ['Address', 'Payment', 'Review'];

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep]               = useState(0);
  const [payMethod, setPayMethod]     = useState('razorpay');
  const [couponCode, setCouponCode]   = useState('');
  const [couponData, setCouponData]   = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [placing, setPlacing]         = useState(false);

  const defaultAddr = user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0];

  const [address, setAddress] = useState({
    name:    user?.name    || '',
    phone:   user?.phone   || '',
    line1:   defaultAddr?.line1    || '',
    line2:   defaultAddr?.line2    || '',
    city:    defaultAddr?.city     || '',
    state:   defaultAddr?.state    || '',
    pincode: defaultAddr?.pincode  || '',
  });

  if (items.length === 0) {
    return (
      <main className="page container empty-state">
        <h1 className="page-title">Your bag is empty</h1>
        <Link to="/" className="btn btn-primary">Continue shopping</Link>
      </main>
    );
  }

  const shippingCharge = subtotal >= 999 ? 0 : 99;
  const discount       = couponData?.discount || 0;
  const total          = subtotal + shippingCharge - discount;

  const setAddr = (k) => (e) => setAddress(prev => ({ ...prev, [k]: e.target.value }));

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const data = await couponsAPI.validate(couponCode.trim(), subtotal);
      setCouponData(data);
      addToast(`Coupon applied! You save ₹${data.discount}`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
      setCouponData(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponData(null);
    setCouponCode('');
  };

  const loadRazorpayScript = () => new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

  const handlePlaceOrder = async () => {
    // Validate address
    const required = ['name', 'phone', 'line1', 'city', 'state', 'pincode'];
    for (const f of required) {
      if (!address[f]?.trim()) { addToast(`Please fill in ${f}`, 'error'); setStep(0); return; }
    }

    setPlacing(true);
    try {
      const orderPayload = {
        items: items.map(i => ({
          productId: i.product.productId || i.product.id,
          size:  i.size,
          color: i.color,
          qty:   i.qty,
        })),
        shipping: address,
        paymentMethod: payMethod,
        couponCode: couponData ? couponCode : undefined,
      };

      const orderRes = await ordersAPI.place(orderPayload);
      const order    = orderRes.order;

      if (payMethod === 'cod') {
        addToast('Order placed! Pay on delivery.', 'success');
        clearCart();
        navigate('/orders');
        return;
      }

      // Razorpay flow
      const loaded = await loadRazorpayScript();
      if (!loaded) { addToast('Payment gateway failed to load. Try again.', 'error'); setPlacing(false); return; }

      const rzpOrderRes = await paymentAPI.createRazorpayOrder(order._id);

      const options = {
        key:          rzpOrderRes.key,
        amount:       rzpOrderRes.amount,
        currency:     rzpOrderRes.currency,
        name:         'DRAPE',
        description:  `Order ${order.orderId}`,
        order_id:     rzpOrderRes.razorpayOrderId,
        prefill: {
          name:    address.name,
          contact: address.phone,
          email:   user?.email || '',
        },
        theme: { color: '#8f4a1c' },
        handler: async (response) => {
          try {
            await paymentAPI.verifyPayment({
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId:           order._id,
            });
            addToast('Payment successful! Order placed.', 'success');
            clearCart();
            navigate('/orders');
          } catch {
            addToast('Payment verification failed. Contact support.', 'error');
          }
        },
        modal: {
          ondismiss: () => {
            addToast('Payment cancelled.', 'info');
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      addToast(err.message, 'error');
      setPlacing(false);
    }
  };

  const lines = items.map(item => (
    <div key={item.key} className="line-item">
      <img src={item.product.image} alt=""/>
      <p>{item.product.name}<small>{item.color}, size {item.size}, qty {item.qty}</small></p>
      <span>₹{(item.product.price * item.qty).toLocaleString('en-IN')}</span>
    </div>
  ));

  const field = (key, label, props = {}) => (
    <div className={`form-group ${props.full ? 'full' : ''}`}>
      <label htmlFor={`addr-${key}`}>{label}</label>
      <input id={`addr-${key}`} value={address[key]} onChange={setAddr(key)}
        placeholder={props.placeholder} autoComplete={props.auto} inputMode={props.mode} maxLength={props.max}/>
    </div>
  );

  return (
    <main className="page container">
      <div className="checkout-body">
        <div>
          <h1 className="page-title">Checkout</h1>
          <ol className="checkout-steps">
            {STEPS.map((s, i) => (
              <li key={s} className={`${i <= step ? 'done' : ''} ${i === step ? 'current' : ''}`} aria-current={i === step ? 'step' : undefined}>
                {s} {i < step && <Check size={16}/>}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <form onSubmit={e => { e.preventDefault(); setStep(1); }}>
              <h2>Delivery address</h2>
              <div className="address-grid">
                {field('name',    'Full name',  { placeholder: 'John Doe', auto: 'name' })}
                {field('phone',   'Phone',      { placeholder: '9876543210', auto: 'tel', mode: 'tel' })}
                {field('line1',   'Address',    { placeholder: 'House no., street, area', auto: 'address-line1', full: true })}
                {field('line2',   'Landmark (optional)', { auto: 'address-line2', full: true })}
                {field('city',    'City',       { placeholder: 'Mumbai', auto: 'address-level2' })}
                {field('state',   'State',      { placeholder: 'Maharashtra', auto: 'address-level1' })}
                {field('pincode', 'Pincode',    { placeholder: '400001', auto: 'postal-code', mode: 'numeric', max: 6 })}
              </div>
              <div className="checkout-btns"><button className="btn btn-primary">Continue to payment</button></div>
            </form>
          )}

          {step === 1 && (
            <section>
              <h2>Payment method</h2>
              <div className="payment-options">
                <label className={`payment-option ${payMethod === 'razorpay' ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value="razorpay" checked={payMethod === 'razorpay'} onChange={() => setPayMethod('razorpay')} />
                  <CreditCard size={22} />
                  <span><strong>Pay online</strong><small>UPI, cards and net banking through Razorpay</small></span>
                </label>
                <label className={`payment-option ${payMethod === 'cod' ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value="cod" checked={payMethod === 'cod'} onChange={() => setPayMethod('cod')} />
                  <Wallet size={22} />
                  <span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span>
                </label>
              </div>

              <div className="coupon-section">
                <label htmlFor="coupon">Coupon code</label>
                {couponData ? (
                  <div className="coupon-applied">
                    <Check size={18} />
                    <span>{couponCode.toUpperCase()} saves you ₹{couponData.discount}</span>
                    <button onClick={handleRemoveCoupon} className="text-link">Remove</button>
                  </div>
                ) : (
                  <div className="coupon-input-row">
                    <input id="coupon" className="field" placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                    />
                    <button className="btn btn-outline" onClick={handleApplyCoupon} disabled={couponLoading}>
                      {couponLoading ? 'Checking' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              <div className="checkout-btns">
                <button className="btn btn-outline" onClick={() => setStep(0)}>Back</button>
                <button className="btn btn-primary" onClick={() => setStep(2)}>Review order</button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h2>Review your order</h2>
              <div className="review-block">
                <h3>Delivering to</h3>
                <p>{address.name}, {address.phone}</p>
                <p>{address.line1}{address.line2 ? `, ${address.line2}` : ''}</p>
                <p>{address.city}, {address.state} {address.pincode}</p>
              </div>
              <div className="review-block">
                <h3>Payment</h3>
                <p>{payMethod === 'razorpay' ? 'Online payment (Razorpay)' : 'Cash on delivery'}</p>
                {couponData && <p>Coupon {couponCode.toUpperCase()} (−₹{discount})</p>}
              </div>
              <div className="review-block">
                <h3>Items</h3>
                {lines}
              </div>
              <div className="checkout-btns">
                <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={placing}>
                  {placing ? 'Processing' : payMethod === 'cod' ? 'Place order' : `Pay ₹${total.toLocaleString('en-IN')}`}
                </button>
              </div>
            </section>
          )}
        </div>

        <aside className="summary" aria-label="Order summary">
          <h2>Order summary</h2>
          {step < 2 && <div className="summary-items">{lines}</div>}
          <p className="summary-row"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></p>
          <p className="summary-row"><span>Shipping</span><span>{shippingCharge === 0 ? 'Free' : `₹${shippingCharge}`}</span></p>
          {discount > 0 && <p className="summary-row saving"><span>Coupon discount</span><span>−₹{discount}</span></p>}
          <p className="summary-row total"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></p>
          <p className="summary-note">Free shipping on orders above ₹999.</p>
        </aside>
      </div>
    </main>
  );
}
