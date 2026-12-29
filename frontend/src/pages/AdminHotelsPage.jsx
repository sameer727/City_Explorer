import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MapPin, Star, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import { hotelApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMPTY_FORM = {
  name: '',
  cityName: '',
  location: '',
  description: '',
  price: '',
  rating: '',
  rooms: '',
  capacity: '',
  category: 'Standard',
  amenities: '',
  images: []
};

export default function AdminHotelsPage() {
  const toast = useToast();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    fetchHotels();
  }, [isAdmin, navigate]);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const { data } = await hotelApi.list();
      setHotels(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (k === 'images') {
          v.forEach((file) => fd.append('images', file));
        } else if (k === 'amenities' && v) {
          fd.append('amenities', JSON.stringify(v.split(',').map((a) => a.trim()).filter(Boolean)));
        } else if (v !== '') {
          fd.append(k, v);
        }
      });

      if (editingId) {
        await hotelApi.update(editingId, fd);
        toast.success('Hotel updated.');
      } else {
        await hotelApi.create(fd);
        toast.success('Hotel added.');
      }
      setFormData(EMPTY_FORM);
      setEditingId(null);
      setShowForm(false);
      fetchHotels();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save hotel.');
    }
  };

  const handleEdit = (hotel) => {
    setFormData({
      name: hotel.name || '',
      cityName: hotel.cityName || hotel.city || '',
      location: hotel.location || '',
      description: hotel.description || '',
      price: hotel.price ?? '',
      rating: hotel.rating ?? '',
      rooms: hotel.rooms ?? '',
      capacity: hotel.capacity ?? '',
      category: hotel.category || 'Standard',
      amenities: hotel.amenities ? hotel.amenities.join(', ') : '',
      images: []
    });
    setEditingId(hotel._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await hotelApi.delete(id);
      setConfirmDeleteId(null);
      toast.info('Hotel deleted.');
      fetchHotels();
    } catch {
      toast.error('Failed to delete hotel.');
    }
  };

  if (!isAdmin) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1280px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6 dark:border-night-border">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink dark:text-night-muted">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to admin console
            </Link>
            <h1 className="mt-3 font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
              Hotel management
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showForm) {
                setFormData(EMPTY_FORM);
                setEditingId(null);
                setShowForm(false);
              } else {
                setShowForm(true);
              }
            }}
            className="btn-primary text-xs"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Cancel' : 'Add hotel'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="mt-8 rounded-[22px] border border-sand bg-white p-6 shadow-soft dark:border-night-border dark:bg-night-surface">
            <div className="grid gap-4 md:grid-cols-2">
              <input placeholder="Hotel name" value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} required className="editorial-input" />
              <input placeholder="City" value={formData.cityName} onChange={(e) => setFormData((p) => ({ ...p, cityName: e.target.value }))} required className="editorial-input" />
              <input placeholder="Address / area" value={formData.location} onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))} required className="editorial-input" />
              <input type="number" placeholder="Price per night (₹)" value={formData.price} onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))} required min="0" className="editorial-input" />
              <input type="number" placeholder="Rating (0–5)" value={formData.rating} onChange={(e) => setFormData((p) => ({ ...p, rating: e.target.value }))} required min="0" max="5" step="0.1" className="editorial-input" />
              <select value={formData.category} onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))} className="editorial-input">
                <option value="Budget">Budget</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
            <textarea rows={3} placeholder="Short description" value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} className="editorial-input mt-4" />
            <input placeholder="Amenities (comma-separated)" value={formData.amenities} onChange={(e) => setFormData((p) => ({ ...p, amenities: e.target.value }))} className="editorial-input mt-4" />
            <input type="file" accept="image/*" multiple onChange={(e) => setFormData((p) => ({ ...p, images: Array.from(e.target.files) }))} className="editorial-input mt-4" />
            <button type="submit" className="btn-primary mt-5">
              {editingId ? 'Save changes' : 'Create hotel'}
            </button>
          </form>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <p className="text-sm text-ink-muted dark:text-night-muted">Loading hotels…</p>
          ) : (
            hotels.map((hotel) => (
              <article key={hotel._id} className="editorial-card flex flex-col justify-between overflow-hidden">
                <img
                  src={hotel.imageUrl?.startsWith('http') ? hotel.imageUrl : `http://localhost:5000${hotel.imageUrl}`}
                  alt={hotel.name}
                  className="aspect-[16/10] w-full object-cover bg-sand-soft"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-lg font-medium text-ink dark:text-night-text">{hotel.name}</h2>
                      <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-ink dark:text-night-text">
                        <Star className="h-3.5 w-3.5 fill-mustard text-mustard" />
                        {hotel.rating}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted dark:text-night-muted">
                      <MapPin className="h-3.5 w-3.5 text-clay" />
                      {hotel.location}, {hotel.cityName || hotel.city}
                    </p>
                    <p className="mt-2 text-sm font-medium text-forest tabular-nums dark:text-sage">
                      ₹{Number(hotel.price).toLocaleString('en-IN')} / night
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-sand/70 pt-3 dark:border-night-border">
                    <button type="button" onClick={() => handleEdit(hotel)} className="btn-secondary flex-1 py-2 text-xs">
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {confirmDeleteId === hotel._id ? (
                      <button type="button" onClick={() => handleDelete(hotel._id)} className="flex-1 rounded-[12px] bg-clay-deep px-3 py-2 text-xs font-medium text-white">
                        Confirm
                      </button>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteId(hotel._id)} className="btn-secondary flex-1 py-2 text-xs hover:text-clay-deep">
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </PageTransition>
  );
}
