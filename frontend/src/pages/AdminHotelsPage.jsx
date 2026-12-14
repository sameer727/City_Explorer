import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Image, MapPin, IndianRupee, Star, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { hotelApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link, useNavigate } from 'react-router-dom';

export default function AdminHotelsPage() {
  const toast = useToast();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [imagePreviews, setImagePreviews] = useState([]);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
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
    contact: '',
    images: []
  });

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
      setError('');
    } catch {
      setError('Failed to fetch hotels');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setFormData((prev) => ({ ...prev, images: files }));
      const newPreviews = [];
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result);
          if (newPreviews.length === files.length) {
            setImagePreviews(newPreviews);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');

      const submitFormData = new FormData();
      submitFormData.append('name', formData.name);
      submitFormData.append('cityName', formData.cityName);
      submitFormData.append('location', formData.location);
      submitFormData.append('description', formData.description);
      submitFormData.append('price', formData.price);
      submitFormData.append('rating', formData.rating);
      submitFormData.append('rooms', formData.rooms);
      submitFormData.append('capacity', formData.capacity);
      submitFormData.append('category', formData.category);

      if (formData.amenities) {
        submitFormData.append('amenities', JSON.stringify(formData.amenities.split(',').map((a) => a.trim())));
      }
      if (formData.contact) {
        submitFormData.append('contact', JSON.stringify(formData.contact));
      }
      if (formData.images && formData.images.length > 0) {
        formData.images.forEach((image) => submitFormData.append('images', image));
      }

      if (editingId) {
        await hotelApi.update(editingId, submitFormData);
        setSuccess('Hotel updated successfully!');
        toast.success('Hotel updated!');
      } else {
        await hotelApi.create(submitFormData);
        setSuccess('Hotel created successfully!');
        toast.success('Hotel created!');
      }

      resetForm();
      fetchHotels();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save hotel';
      setError(msg);
      toast.error(msg);
    }
  };

  const resetForm = () => {
    setFormData({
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
      contact: '',
      images: []
    });
    setImagePreviews([]);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (hotel) => {
    setFormData({
      name: hotel.name,
      cityName: hotel.cityName || hotel.city || '',
      location: hotel.location,
      description: hotel.description || '',
      price: hotel.price,
      rating: hotel.rating,
      rooms: hotel.rooms || '',
      capacity: hotel.capacity || '',
      category: hotel.category || 'Standard',
      amenities: hotel.amenities ? hotel.amenities.join(', ') : '',
      contact: hotel.contact ? JSON.stringify(hotel.contact) : '',
      images: []
    });
    setImagePreviews(hotel.images || (hotel.imageUrl ? [hotel.imageUrl] : []));
    setEditingId(hotel._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await hotelApi.delete(id);
      setConfirmDeleteId(null);
      setSuccess('Hotel deleted successfully!');
      toast.info('Hotel deleted.');
      fetchHotels();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      toast.error('Failed to delete hotel');
    }
  };

  if (!isAdmin) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl py-4 text-left">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-display font-black text-cartoon-pink hover:underline mb-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Center
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1E1B4B] dark:text-white">
              Hotel Management 🏨
            </h1>
            <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">Add, edit, and manage hotels</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
            className="cartoon-btn flex items-center gap-2 rounded-full border-2 border-[#1E1B4B] bg-cartoon-pink px-5 py-2.5 font-display text-xs font-black text-white shadow-clayPink"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Cancel' : 'Add Hotel'}
          </button>
        </div>

        {error && (
          <div className="mb-4 flex gap-3 rounded-2xl border-2 border-[#1E1B4B] bg-rose-50 p-4 dark:bg-rose-950/30">
            <AlertCircle className="h-5 w-5 text-rose-600" />
            <p className="text-xs font-bold text-rose-700 dark:text-rose-300">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 flex gap-3 rounded-2xl border-2 border-[#1E1B4B] bg-cartoon-mintSoft p-4">
            <CheckCircle className="h-5 w-5 text-emerald-700" />
            <p className="text-xs font-bold text-emerald-800">{success}</p>
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="mb-8 rounded-[2.2rem] border-4 border-[#1E1B4B] bg-white p-6 dark:bg-slate-950 shadow-clay">
            <form onSubmit={handleSubmit} className="space-y-5 text-xs font-bold">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="text"
                  name="name"
                  placeholder="Hotel Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  name="cityName"
                  placeholder="City Name"
                  value={formData.cityName}
                  onChange={handleInputChange}
                  required
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  name="location"
                  placeholder="Location/Address"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  name="price"
                  placeholder="Price per night (₹)"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  name="rating"
                  placeholder="Rating (0-5)"
                  value={formData.rating}
                  onChange={handleInputChange}
                  required
                  min="0"
                  max="5"
                  step="0.1"
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                >
                  <option value="Budget">Budget</option>
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="number"
                  name="rooms"
                  placeholder="Number of Rooms (e.g. 50)"
                  value={formData.rooms}
                  onChange={handleInputChange}
                  min="0"
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  name="capacity"
                  placeholder="Total Capacity (e.g. 100)"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  min="0"
                  className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <textarea
                name="description"
                placeholder="Hotel Description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                className="w-full rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
              />

              <input
                type="text"
                name="amenities"
                placeholder="Amenities (comma-separated: WiFi, Pool, Gym)"
                value={formData.amenities}
                onChange={handleInputChange}
                className="w-full rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2.5 dark:bg-slate-900 dark:text-white"
              />

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-black text-slate-700 dark:text-slate-300">
                  <Image className="h-4 w-4" />
                  Hotel Images (Select up to 5)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="w-full rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 px-4 py-2 dark:bg-slate-900 dark:text-white"
                />
                {imagePreviews.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {imagePreviews.map((preview, idx) => (
                      <img
                        key={idx}
                        src={preview?.startsWith('http') || preview?.startsWith('data:') ? preview : `http://localhost:5000${preview}`}
                        alt={`Preview ${idx}`}
                        className="h-20 w-20 rounded-xl object-cover border-2 border-[#1E1B4B]"
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="cartoon-btn w-full rounded-full border-2 border-[#1E1B4B] bg-cartoon-blue py-3 font-display text-xs font-black text-white shadow-clayBlue"
              >
                {editingId ? 'Update Hotel 🏨' : 'Create Hotel 🏨'}
              </button>
            </form>
          </div>
        )}

        {/* Hotels List */}
        {loading ? (
          <div className="text-center font-display font-bold text-slate-500 py-10">Loading hotels...</div>
        ) : hotels.length === 0 ? (
          <div className="rounded-[2rem] border-3 border-[#1E1B4B] bg-white p-10 text-center dark:bg-slate-950">
            <p className="font-display font-black text-slate-600 dark:text-slate-400">No hotels found. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <div
                key={hotel._id}
                className="overflow-hidden rounded-[2.2rem] border-4 border-[#1E1B4B] bg-white shadow-clay dark:bg-slate-950 flex flex-col justify-between"
              >
                <img
                  src={hotel.imageUrl?.startsWith('http') ? hotel.imageUrl : `http://localhost:5000${hotel.imageUrl}`}
                  alt={hotel.name}
                  className="h-48 w-full object-cover border-b-4 border-[#1E1B4B]"
                />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-black text-[#1E1B4B] dark:text-white">{hotel.name}</h3>
                    <div className="mt-2 space-y-1 text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-cartoon-pink shrink-0" />
                        {hotel.location} ({hotel.cityName || hotel.city})
                      </div>
                      <div className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4 text-emerald-600 shrink-0" />
                        ₹{Number(hotel.price).toLocaleString('en-IN')}/night
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-400 fill-amber-400 shrink-0" />
                        {hotel.rating}/5
                      </div>
                    </div>

                    {hotel.description && (
                      <p className="mt-3 line-clamp-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                        {hotel.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(hotel)}
                      className="cartoon-btn flex-1 flex items-center justify-center gap-1 rounded-2xl border-2 border-[#1E1B4B] bg-cartoon-blueSoft py-2 font-display text-xs font-black text-sky-900"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </button>
                    {confirmDeleteId === hotel._id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(hotel._id)}
                        className="cartoon-btn flex-1 flex items-center justify-center gap-1 rounded-2xl border-2 border-[#1E1B4B] bg-rose-600 py-2 font-display text-xs font-black text-white"
                      >
                        Confirm?
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(hotel._id)}
                        className="cartoon-btn flex-1 flex items-center justify-center gap-1 rounded-2xl border-2 border-[#1E1B4B] bg-rose-100 py-2 font-display text-xs font-black text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
