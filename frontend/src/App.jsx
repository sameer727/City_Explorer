import { AnimatePresence } from 'framer-motion';
import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { Suspense, lazy, useEffect, useState } from 'react';
import MainLayout from './components/MainLayout';
import HomePage from './pages/HomePage';
import { useAuth } from './context/AuthContext';
import { registerLogoutCallback } from './lib/api';
import ProtectedRoute from './components/ProtectedRoute';

const ExploreCitiesPage = lazy(() => import('./pages/ExploreCitiesPage'));
const PlaceDetailsPage = lazy(() => import('./pages/PlaceDetailsPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const ContactUsPage = lazy(() => import('./pages/ContactUsPage'));
const HotelsPage = lazy(() => import('./pages/HotelsPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'));
const AdminMessagesPage = lazy(() => import('./pages/AdminMessagesPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminHotelsPage = lazy(() => import('./pages/AdminHotelsPage'));
const AdminBookingsPage = lazy(() => import('./pages/AdminBookingsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));

function RouteLoader() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-[1440px] items-center justify-center px-4 py-16">
      <div className="flex items-center gap-3 rounded-full border border-sand bg-white px-5 py-2.5 text-sm text-ink-muted shadow-soft dark:border-night-border dark:bg-night-surface dark:text-night-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-forest dark:bg-mustard" />
        Loading…
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { logout } = useAuth();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('cityexplorer_dark_mode') === '1');

  useEffect(() => {
    registerLogoutCallback(logout);
  }, [logout]);

  useEffect(() => {
    localStorage.setItem('cityexplorer_dark_mode', darkMode ? '1' : '0');
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<RouteLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route element={<MainLayout darkMode={darkMode} setDarkMode={setDarkMode} />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExploreCitiesPage />} />
            <Route path="/attractions" element={<Navigate to="/explore?tab=places" replace />} />
            <Route path="/dashboard" element={<Navigate to="/explore" replace />} />
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/trips" element={<MyBookingsPage />} />
            <Route path="/my-bookings" element={<MyBookingsPage defaultTab="bookings" />} />
            <Route path="/places/:id" element={<PlaceDetailsPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/admin/login" element={<LoginPage defaultAdminMode />} />
            <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/messages" element={<ProtectedRoute requireAdmin><AdminMessagesPage /></ProtectedRoute>} />
            <Route path="/admin/hotels" element={<ProtectedRoute requireAdmin><AdminHotelsPage /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute requireAdmin><AdminBookingsPage /></ProtectedRoute>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}
