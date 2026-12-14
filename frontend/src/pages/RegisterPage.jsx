import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { login, isLoggedIn } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (isLoggedIn) return <Navigate to="/explore" replace />;

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authApi.register({ name: form.name, email: form.email, password: form.password });
      const loginRes = await authApi.login({ email: form.email, password: form.password });
      if (!loginRes.data?.token) {
        throw new Error('Registration succeeded, please sign in.');
      }
      login(loginRes.data.token);
      toast.success('Account created! Welcome to CityExplorer.');
      navigate('/explore');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto grid min-h-[65vh] max-w-4xl items-center gap-10 py-6 text-left lg:grid-cols-2">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-cartoon-purple">
            Create Account 🌟
          </span>
          <h1 className="font-display text-4xl font-black text-[#1E1B4B] dark:text-white mt-2 leading-tight">
            Join CityExplorer Travel! 🎉✨
          </h1>
          <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
            Create an account to book premium stays, plan itineraries, and save wishlists.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay"
        >
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-cartoon-mint flex items-center justify-center text-xl border-2 border-[#1E1B4B]">
              👤
            </div>
            <div>
              <h2 className="font-display font-black text-2xl text-[#1E1B4B] dark:text-white">
                Create Account
              </h2>
              <span className="text-[11px] font-bold text-cartoon-purple">Join the travel community</span>
            </div>
          </div>

          <div className="space-y-4 text-xs font-bold">
            <div>
              <label htmlFor="register-name" className="block text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
              <input
                id="register-name"
                name="name"
                type="text"
                value={form.name}
                onChange={onChange}
                placeholder="Alex Rivera"
                required
                className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
              />
            </div>

            <div>
              <label htmlFor="register-email" className="block text-slate-600 dark:text-slate-300 mb-1">Email Address</label>
              <input
                id="register-email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                placeholder="you@example.com"
                required
                className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
              />
            </div>

            <div>
              <label htmlFor="register-password" className="block text-slate-600 dark:text-slate-300 mb-1">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                minLength={6}
                value={form.password}
                onChange={onChange}
                placeholder="At least 6 characters"
                required
                className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full py-3.5 rounded-full bg-cartoon-purple text-white font-display font-black text-sm border-2 border-[#1E1B4B] shadow-clayPurple cartoon-btn disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account 🚀'}
          </button>

          <p className="mt-4 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-black text-cartoon-purple hover:underline">
              Sign In Here ✨
            </Link>
          </p>
        </form>
      </div>
    </PageTransition>
  );
}
