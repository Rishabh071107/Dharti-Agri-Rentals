import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tractor, CalendarCheck, BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardRouteForRole } from '../../config/navigation';
import { Button, Input } from '../../components/ui';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const createdUser = await register({
        name,
        email,
        phone: phone.trim() || undefined,
        password,
      });
      navigate(getDashboardRouteForRole(createdUser?.role), { replace: true });
    } catch (err) {
      const firstValidationMsg = err.response?.data?.errors?.[0]?.message;
      setError(firstValidationMsg || err.response?.data?.message || 'Registration failed.');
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
            Create your farmer account to register fields, request agricultural machinery and
            track job completion and invoices.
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
        </div>

        <div className="auth-split__footer">
          Smart Agricultural Equipment Rental Management
        </div>
      </section>

      <section className="auth-split__panel">
        <div className="auth-form-box">
          <div className="auth-form-box__mobile-brand">Dharti Agri Rentals</div>
          <h1>Create Farmer Account</h1>
          <p className="auth-form-box__subtitle text-sm">
            Register to request agricultural equipment and track bookings.
          </p>

          {error && (
            <div className="auth-alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
            <Input
              id="name"
              label="Full Name"
              type="text"
              required
              minLength={2}
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input
              id="reg-email"
              label="Email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              id="phone"
              label="Phone (optional)"
              type="tel"
              placeholder="+91 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <Input
              id="reg-password"
              label="Password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              {submitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-sm text-muted" style={{ marginTop: '20px', textAlign: 'center' }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
