import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cityImage } from '../lib/mock';

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (isLoggedIn) return <Navigate to="/explore" replace />;

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login({ email: form.email, password: form.password });
      if (!res.data?.token) throw new Error('No authentication token returned');
      login(res.data.token);
      toast.success('Welcome back.');
      navigate('/explore');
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
            src={cityImage('Jaipur')}
            alt="Jaipur architecture"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <h2 className="font-display text-3xl font-normal leading-snug">
              Save places, post notes, and manage your upcoming stays.
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Sign in to pick up where you left off across India and worldwide.
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="flex flex-col justify-center rounded-[24px] border border-sand bg-white p-8 shadow-soft sm:p-10 dark:border-night-border dark:bg-night-surface"
        >
          <h1 className="font-display text-3xl font-normal text-ink dark:text-night-text">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
            Access your saved places, reviews, and hotel bookings.
          </p>

          <div className="mt-7 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                placeholder="you@example.com"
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
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="mt-5 text-center text-xs text-ink-muted dark:text-night-muted">
            New to CityExplorer?{' '}
            <Link to="/register" className="font-medium text-forest hover:underline dark:text-mustard">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </PageTransition>
  );
}
