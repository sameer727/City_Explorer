import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cityImage } from '../lib/mock';

export default function RegisterPage() {
  const { login, isLoggedIn } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      await authApi.register({ name: form.name, email: form.email, password: form.password });
      const loginRes = await authApi.login({ email: form.email, password: form.password });
      if (!loginRes.data?.token) throw new Error('Account created. Please sign in.');
      login(loginRes.data.token);
      toast.success('Welcome to CityExplorer.');
      navigate('/explore');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed.';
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
            src={cityImage('Munnar')}
            alt="Munnar hills"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <h2 className="font-display text-3xl font-normal leading-snug">
              Start curating places worth remembering.
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Create a free account to bookmark destinations, post reviews, and book stays.
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="flex flex-col justify-center rounded-[24px] border border-sand bg-white p-8 shadow-soft sm:p-10 dark:border-night-border dark:bg-night-surface"
        >
          <h1 className="font-display text-3xl font-normal text-ink dark:text-night-text">
            Create account
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
            Join CityExplorer in less than a minute.
          </p>

          <div className="mt-7 space-y-4">
            <div>
              <label htmlFor="register-name" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                Full name
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                value={form.name}
                onChange={onChange}
                placeholder="Your name"
                required
                className="editorial-input"
              />
            </div>

            <div>
              <label htmlFor="register-email" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                Email address
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                Password
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                minLength={6}
                value={form.password}
                onChange={onChange}
                placeholder="At least 6 characters"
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
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p className="mt-5 text-center text-xs text-ink-muted dark:text-night-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-forest hover:underline dark:text-mustard">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </PageTransition>
  );
}
