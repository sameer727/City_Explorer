import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, User } from 'lucide-react';
import { authApi } from '../lib/api';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cityImage } from '../lib/mock';

function isTokenAdmin(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json)?.isAdmin === true;
  } catch {
    return false;
  }
}

export default function LoginPage({ defaultAdminMode = false }) {
  const { login, isLoggedIn, isAdmin } = useAuth();
  const toast = useToast();
  const [adminMode, setAdminMode] = useState(defaultAdminMode);
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setAdminMode(defaultAdminMode);
    setError('');
  }, [defaultAdminMode]);

  if (isLoggedIn) {
    if (adminMode && isAdmin) return <Navigate to="/admin" replace />;
    if (!adminMode) return <Navigate to="/explore" replace />;
  }

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login({ email: form.email, password: form.password });
      const token = res.data?.token;
      if (!token) throw new Error('No authentication token returned');

      const tokenIsAdmin = isTokenAdmin(token);
      if (adminMode && !tokenIsAdmin) {
        const msg = 'This account does not have admin access.';
        setError(msg);
        toast.error(msg);
        return;
      }

      login(token);
      if (adminMode && tokenIsAdmin) {
        toast.success('Welcome back, Admin.');
        navigate('/admin');
      } else {
        toast.success('Welcome back.');
        navigate('/explore');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Sign in failed. Please check your email and password.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto grid max-w-5xl items-stretch gap-8 px-4 py-12 text-left sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-16">
        <div className="relative hidden overflow-hidden rounded-[24px] border border-sand lg:block dark:border-night-border">
          <img
            src={cityImage(adminMode ? 'Udaipur' : 'Jaipur')}
            alt={adminMode ? 'CityExplorer admin workspace' : 'Jaipur architecture'}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <h2 className="font-display text-3xl font-normal leading-snug">
              {adminMode
                ? 'Manage hotels, monitor bookings, and review inquiries.'
                : 'Save places, post notes, and manage your upcoming stays.'}
            </h2>
            <p className="mt-2 text-sm text-white/80">
              {adminMode
                ? 'Authorized administrator access to CityExplorer operations.'
                : 'Sign in to pick up where you left off across India and worldwide.'}
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="flex flex-col justify-center rounded-[24px] border border-sand bg-white p-8 shadow-soft sm:p-10 dark:border-night-border dark:bg-night-surface"
        >
          <div
            className="mb-6 grid grid-cols-2 rounded-[12px] border border-sand bg-canvas p-1 dark:border-night-border dark:bg-night-bg"
            role="tablist"
            aria-label="Sign in role"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!adminMode}
              onClick={() => {
                setAdminMode(false);
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-xs font-medium transition ${
                !adminMode
                  ? 'bg-white text-ink shadow-soft dark:bg-night-surface dark:text-night-text'
                  : 'text-ink-muted hover:text-ink dark:text-night-muted dark:hover:text-night-text'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Traveler
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={adminMode}
              onClick={() => {
                setAdminMode(true);
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-xs font-medium transition ${
                adminMode
                  ? 'bg-forest text-white shadow-soft'
                  : 'text-ink-muted hover:text-ink dark:text-night-muted dark:hover:text-night-text'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </button>
          </div>

          <h1 className="font-display text-3xl font-normal text-ink dark:text-night-text">
            {adminMode ? 'Admin sign in' : 'Sign in'}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
            {adminMode
              ? 'Sign in with an administrator account to open the control panel.'
              : 'Access your saved places, reviews, and hotel bookings.'}
          </p>

          <div className="mt-7 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                {adminMode ? 'Admin email address' : 'Email address'}
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                placeholder={adminMode ? 'admin@cityexplorer.app' : 'you@example.com'}
                required
                className="editorial-input"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                placeholder="••••••••"
                required
                className="editorial-input"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-[10px] border border-clay/30 bg-clay-light px-3 py-2 text-xs text-clay-deep">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3">
            {loading
              ? 'Signing in…'
              : adminMode
                ? 'Sign in to Admin'
                : 'Sign in'}
          </button>

          {!adminMode && (
            <p className="mt-5 text-center text-xs text-ink-muted dark:text-night-muted">
              New to CityExplorer?{' '}
              <Link to="/register" className="font-medium text-forest hover:underline dark:text-mustard">
                Create an account
              </Link>
            </p>
          )}

          {adminMode && (
            <p className="mt-5 text-center text-xs text-ink-muted dark:text-night-muted">
              In MongoDB mode, set <code className="rounded bg-sand-soft px-1.5 py-0.5 text-[11px] dark:bg-night-elevated">ADMIN_EMAIL</code> &amp;{' '}
              <code className="rounded bg-sand-soft px-1.5 py-0.5 text-[11px] dark:bg-night-elevated">ADMIN_PASSWORD</code> or run{' '}
              <code className="rounded bg-sand-soft px-1.5 py-0.5 text-[11px] dark:bg-night-elevated">make_admin.js</code>.
            </p>
          )}
        </form>
      </div>
    </PageTransition>
  );
}
