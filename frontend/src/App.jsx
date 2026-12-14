import { AnimatePresence } from 'framer-motion';
import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import MainLayout from './components/MainLayout';
import HomePage from './pages/HomePage';
import ExploreCitiesPage from './pages/ExploreCitiesPage';
import PlaceDetailsPage from './pages/PlaceDetailsPage';
import FavoritesPage from './pages/FavoritesPage';
import ContactUsPage from './pages/ContactUsPage';
import HotelsPage from './pages/HotelsPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminMessagesPage from './pages/AdminMessagesPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminHotelsPage from './pages/AdminHotelsPage';
import AdminBookingsPage from './pages/AdminBookingsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { useAuth } from './context/AuthContext';
import { registerLogoutCallback } from './lib/api';
import ProtectedRoute from './components/ProtectedRoute';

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
      <Routes location={location} key={location.pathname}>
        <Route element={<MainLayout darkMode={darkMode} setDarkMode={setDarkMode} />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreCitiesPage />} />
          <Route path="/attractions" element={<Navigate to="/explore?tab=landmarks" replace />} />
          <Route path="/dashboard" element={<Navigate to="/explore" replace />} />
          <Route path="/hotels" element={<HotelsPage />} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
          <Route path="/places/:id" element={<PlaceDetailsPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/messages" element={<ProtectedRoute requireAdmin><AdminMessagesPage /></ProtectedRoute>} />
          <Route path="/admin/hotels" element={<ProtectedRoute requireAdmin><AdminHotelsPage /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute requireAdmin><AdminBookingsPage /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}
