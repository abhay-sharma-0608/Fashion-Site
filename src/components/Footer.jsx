import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/AppContext';
import SizeGuideModal from './SizeGuideModal';
import './Footer.css';

export default function Footer() {
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const { addToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    addToast('This is a demo store, so your email was not saved.', 'info');
    e.target.reset();
  };

  return (
    <footer className="footer">
      {showSizeGuide && <SizeGuideModal onClose={() => setShowSizeGuide(false)} />}
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <p className="footer-logo">DRAPE</p>
            <p>Modern clothing, crafted with intention and worn with confidence.</p>
          </div>
          <nav className="footer-links" aria-label="Shop">
            <h2>Shop</h2>
            <Link to="/category/tshirts">T-Shirts</Link>
            <Link to="/category/shirts">Shirts</Link>
            <Link to="/category/jeans">Jeans</Link>
            <Link to="/category/trousers">Trousers</Link>
          </nav>
          <nav className="footer-links" aria-label="Help">
            <h2>Help</h2>
            <Link to="/orders">My orders</Link>
            <Link to="/track">Track order</Link>
            <button onClick={() => setShowSizeGuide(true)}>Size guide</button>
            <Link to="/orders">Returns and refunds</Link>
          </nav>
          <nav className="footer-links" aria-label="About">
            <h2>About</h2>
            <Link to="/about">About DRAPE</Link>
            <Link to="/privacy">Privacy</Link>
            <a href="https://github.com/abhay-sharma-0608" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/abhay-sha/" target="_blank" rel="noreferrer">LinkedIn</a>
          </nav>
          <form className="footer-newsletter" onSubmit={handleSubscribe}>
            <label htmlFor="newsletter">Get early access to new drops</label>
            <div>
              <input id="newsletter" className="field" type="email" required placeholder="Your email address" />
              <button className="btn">Subscribe</button>
            </div>
          </form>
        </div>
        <p className="footer-bottom">© 2026 Abhay Sharma. All rights reserved.</p>
      </div>
    </footer>
  );
}
