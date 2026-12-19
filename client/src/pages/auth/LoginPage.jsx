import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tractor, CalendarCheck, BarChart3, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardRouteForRole } from '../../config/navigation';
import { Button, Input } from '../../components/ui';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email, password });
      navigate(getDashboardRouteForRole(loggedInUser?.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-split">
      <section className="auth-split__brand">
        <div className="auth-split__logo">
          <Tractor size={26} />
          <span>Dharti Agri Rentals</span>
        </div>

        <div className="auth-split__hero">
          <h2>Powering smarter agricultural operations.</h2>
          <p>
            One platform to manage agricultural machinery rentals, streamline field operations and
            keep every booking, job and payment organized.
          </p>
          <ul className="auth-split__features">
            <li>
              <Tractor size={18} />
              <span>Machinery &amp; Fleet Management</span>
            </li>
            <li>
              <CalendarCheck size={18} />
              <span>Intelligent Booking &amp; Scheduling</span>
            </li>
            <li>
              <BarChart3 size={18} />
              <span>Field Operations &amp; Business Insights</span>
            </li>
          </ul>

          <svg
            className="auth-split__illustration"
            viewBox="0 0 360 110"
            width="100%"
            height="110"
            fill="none"
            aria-hidden="true"
          >
            <rect x="4" y="18" width="104" height="58" rx="8" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            <rect x="128" y="18" width="104" height="58" rx="8" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            <rect x="252" y="18" width="104" height="58" rx="8" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            <path d="M108 47H128M232 47H252" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="56" cy="47" r="10" fill="rgba(255,255,255,0.16)" />
            <circle cx="180" cy="47" r="10" fill="rgba(255,255,255,0.16)" />
            <circle cx="304" cy="47" r="10" fill="rgba(255,255,255,0.16)" />
          </svg>
        </div>

        <div className="auth-split__footer">
          Smart Agricultural Equipment Rental Management
        </div>
      </section>

      <section className="auth-split__panel">
        <div className="auth-form-box">
          <div className="auth-form-box__mobile-brand">Dharti Agri Rentals</div>
          <h1>Welcome back</h1>
          <p className="auth-form-box__subtitle text-sm">Sign in to access your workspace.</p>

          {error && (
            <div className="auth-alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
            <Input
              id="email"
              label="Work Email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@organization.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="form-field">
              <label htmlFor="password" className="form-field__label">
                Password<span className="form-field__required">*</span>
              </label>
              <div className="password-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="input-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-wrap__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-sm text-muted" style={{ marginTop: '20px', textAlign: 'center' }}>
            New farmer? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
