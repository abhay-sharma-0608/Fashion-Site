import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, useToast } from '../context/AppContext';
import { Eye, EyeOff } from 'lucide-react';
import { HERO_SLIDES } from "../data/products";
import './Login.css';

export default function Login() {
  const [mode, setMode]         = useState('login'); // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [form, setForm]         = useState({ name: '', email: '', password: '', phone: '' });

  const { login, register } = useAuth();
  const { addToast }        = useToast();
  const navigate            = useNavigate();
  const { key }             = useLocation();

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        addToast('Welcome back!', 'success');
      } else {
        if (form.password.length < 6) { addToast('Password must be at least 6 characters', 'error'); setLoading(false); return; }
        await register(form.name, form.email, form.password, form.phone);
        addToast('Account created successfully!', 'success');
      }
      // Opened directly, there is no earlier page to go back to
      if (key === "default") navigate("/"); else navigate(-1);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';
  const field = (key, label, props) => (
    <div className="form-group">
      <label htmlFor={`login-${key}`}>{label}</label>
      <input id={`login-${key}`} value={form[key]} onChange={set(key)} {...props}/>
    </div>
  );

  return (
    <main className="login-page">
      <div className="login-photo"><img src={HERO_SLIDES[2].image} alt=""/></div>
      <div className="login-panel">
        <h1 className="page-title">{isLogin ? 'Welcome back' : 'Create account'}</h1>
        <p>{isLogin ? 'Sign in to check out and see your orders.' : 'Save your details and follow your orders.'}</p>

        <div className="login-tabs">
          <button className={isLogin ? 'active' : ''} aria-pressed={isLogin} onClick={() => setMode('login')}>Sign in</button>
          <button className={isLogin ? '' : 'active'} aria-pressed={!isLogin} onClick={() => setMode('register')}>Register</button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {!isLogin && field('name', 'Full name', { type: 'text', placeholder: 'John Doe', autoComplete: 'name', required: true })}
          {!isLogin && field('phone', 'Phone (optional)', { type: 'tel', placeholder: '9876543210', autoComplete: 'tel' })}
          {field('email', 'Email', { type: 'email', placeholder: 'john@example.com', autoComplete: 'email', required: true })}
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="password-wrap">
              <input id="login-password" type={showPass ? 'text' : 'password'} placeholder={isLogin ? '' : 'At least 6 characters'}
                autoComplete={isLogin ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} required />
              <button type="button" aria-label={showPass ? 'Hide password' : 'Show password'} onClick={() => setShowPass(v => !v)}>
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Please wait' : isLogin ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="login-switch">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => setMode(isLogin ? 'register' : 'login')}>{isLogin ? 'Register' : 'Sign in'}</button>
        </p>
      </div>
    </main>
  );
}
