import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, phone };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      login(data.customer, data.token);
      navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split">
      <section className="login-hero">
        <div className="login-hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="brand-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>SwiftParcel</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Logistics Operations Platform
              </div>
            </div>
          </div>

          <h1>Precision courier booking and real-time hub dispatch.</h1>
          <p>
            Book Standard or Express shipments across operational hubs, monitor live delivery
            stages, and manage courier workflows from a unified dashboard.
          </p>

          <div className="hero-illustration" aria-hidden="true">
            <svg viewBox="0 0 420 120" width="100%" height="110" fill="none">
              <rect x="8" y="20" width="96" height="80" rx="10" fill="#1e293b" stroke="#334155" />
              <text x="24" y="52" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">ORIGIN HUB</text>
              <text x="24" y="72" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="sans-serif">Ahmedabad</text>

              <path d="M114 60 H200" stroke="#3b82f6" strokeWidth="2.5" strokeDasharray="5 5" />
              <circle cx="158" cy="60" r="14" fill="#2563eb" />
              <path d="M153 60 L157 64 L164 56" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

              <rect x="210" y="20" width="96" height="80" rx="10" fill="#1e293b" stroke="#334155" />
              <text x="226" y="52" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">IN-TRANSIT</text>
              <text x="226" y="72" fill="#fb923c" fontSize="13" fontWeight="bold" fontFamily="sans-serif">Express Air</text>

              <path d="M312 60 H336" stroke="#22c55e" strokeWidth="2.5" />
              <rect x="336" y="28" width="78" height="64" rx="10" fill="#14532d" stroke="#22c55e" />
              <text x="345" y="64" fill="#dcfce7" fontSize="10.5" fontWeight="bold" fontFamily="sans-serif">DELIVERED</text>
            </svg>
          </div>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>99.9%</strong>
            <span>Hub Uptime</span>
          </div>
          <div className="hero-metric">
            <strong>Express</strong>
            <span>Priority Routing</span>
          </div>
          <div className="hero-metric">
            <strong>Live</strong>
            <span>Stage Tracking</span>
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create Customer Account'}
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {mode === 'login'
                ? 'Enter your credentials to access your courier workspace.'
                : 'Register a customer account to book and track parcels.'}
            </p>
          </div>

          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@swiftparcel.in"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  style={{ paddingRight: '3.75rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.25rem' }}
              disabled={loading}
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Customer Account'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
