const Hotel = require('../models/Hotel');
const path = require('path');
const fs = require('fs');

const mockHotels = [
  { _id: 'mock-hotel-1', cityName: 'Mumbai', name: 'The Taj Mahal Palace', location: 'Colaba, near Gateway of India', description: 'Historic luxury hotel with sea views and iconic architecture.', rating: 4.9, price: 15000, reviews: 4200, imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-2', cityName: 'Mumbai', name: 'Trident Nariman Point', location: 'Nariman Point, near Marine Drive', description: 'Elegant five-star property with marina and city skyline views.', rating: 4.8, price: 12000, reviews: 3100, imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-3', cityName: 'Delhi', name: 'The Leela Palace', location: 'Chanakyapuri, Diplomatic Enclave', description: 'Sumptuous palace hotel blending Mughal and contemporary design.', rating: 4.9, price: 18000, reviews: 2800, imageUrl: 'https://images.unsplash.com/photo-1542314831-c6a420325142?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-4', cityName: 'Delhi', name: 'ITC Maurya', location: 'Sardar Patel Marg', description: 'Luxury hotel with refined dining and spacious rooms.', rating: 4.7, price: 14000, reviews: 3500, imageUrl: 'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-5', cityName: 'Jaipur', name: 'Rambagh Palace', location: 'Bhawani Singh Road', description: 'Royal heritage hotel with grand gardens and regal interiors.', rating: 5.0, price: 25000, reviews: 1800, imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-6', cityName: 'Jaipur', name: 'Fairmont Jaipur', location: 'Riico Industrial Area, Kukas', description: 'Opulent resort with stunning Indo-Islamic architecture.', rating: 4.8, price: 11000, reviews: 2100, imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-7', cityName: 'Visakhapatnam', name: 'Novotel Visakhapatnam Varun Beach', location: 'Beach Road, near RK Beach', description: 'Contemporary beachfront hotel with sea-facing rooms.', rating: 4.6, price: 8500, reviews: 1500, imageUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-8', cityName: 'Visakhapatnam', name: 'Taj Gateway Hotel', location: 'Beach Road', description: 'Reliable upscale hotel with coastal comfort and amenities.', rating: 4.5, price: 7000, reviews: 1200, imageUrl: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-9', cityName: 'Udaipur', name: 'Taj Lake Palace', location: 'Lake Pichola', description: 'Romantic luxury hotel located on a lake island.', rating: 4.9, price: 30000, reviews: 2900, imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-10', cityName: 'Agra', name: 'The Oberoi Amarvilas', location: 'Taj East Gate Road', description: 'Grand hotel with direct views of the Taj Mahal.', rating: 5.0, price: 35000, reviews: 4100, imageUrl: 'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-11', cityName: 'Tirupati', name: 'Fortune Select Grand Ridge', location: 'Shilparamam, Tiruchanoor Road', description: 'A modern hotel perfect for pilgrimage travelers.', rating: 4.4, price: 5500, reviews: 950, imageUrl: 'https://images.unsplash.com/photo-1618773928120-2c1473659eb0?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-12', cityName: 'Hyderabad', name: 'Taj Banjara', location: 'Banjara Hills', description: 'Luxury hotel in a prime city location with lush gardens.', rating: 4.6, price: 9000, reviews: 2200, imageUrl: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-13', cityName: 'Mysuru', name: 'Lalitha Mahal Palace Hotel', location: 'T. Narasipura Road, near Mysore Palace', description: 'Grand heritage palace stay offering royal gardens and views of Chamundi Hill.', rating: 4.8, price: 11500, reviews: 1650, imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-14', cityName: 'Munnar', name: 'Tea County Hill Resort', location: 'KTDC Hill Resort, Munnar', description: 'Misty hillside retreat surrounded by lush Western Ghats tea estates.', rating: 4.7, price: 7800, reviews: 1420, imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-15', cityName: 'Manali', name: 'Span Resort & Spa', location: 'Kullu-Manali Highway, Beas Riverbank', description: 'Alpine riverside resort nestled amid pine forests and snow-capped peaks.', rating: 4.8, price: 9200, reviews: 1890, imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-hotel-16', cityName: 'Leh Ladakh', name: 'The Grand Dragon Ladakh', location: 'Old Road, Sheynam, Leh', description: 'Warm luxury eco-friendly retreat overlooking Stok Kangri mountains.', rating: 4.9, price: 12500, reviews: 1120, imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80' }
];

// Get all hotels
const getMockHotelsStore = () => {
  if (!global.mockHotelsStore) {
    global.mockHotelsStore = [...mockHotels];
  }
  return global.mockHotelsStore;
};

const getHotels = async (req, res) => {
  try {
    if (process.env.MOCK_DATABASE === 'true') {
      return res.json(getMockHotelsStore());
    }

    const hotels = await Hotel.find().populate('createdBy', 'name email');
    const normalizedHotels = hotels.map((hotel) => ({
      ...hotel.toObject(),
      city: hotel.city || hotel.cityName || ''
    }));
    res.json(normalizedHotels);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single hotel
const getHotelById = async (req, res) => {
  try {
    if (process.env.MOCK_DATABASE === 'true') {
      const hotel = getMockHotelsStore().find(h => h._id === req.params.id);
      if (!hotel) {
        return res.status(404).json({ message: 'Hotel not found' });
      }
      return res.json(hotel);
    }

    const hotel = await Hotel.findById(req.params.id).populate('createdBy', 'name email');
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    res.json(hotel);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create hotel (admin only)
const createHotel = async (req, res) => {
  try {
    const { cityName, name, location, description, amenities, rating, price, rooms, capacity, category, contact } = req.body;

    if (process.env.MOCK_DATABASE === 'true') {
      const uploadedImage = req.files && req.files.length > 0
        ? `/uploads/${req.files[0].filename}`
        : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';
      const created = {
        _id: `mock-hotel-${Date.now()}`,
        cityName,
        name,
        location,
        description,
        price: Number(price),
        rating: Number(rating),
        rooms: parseInt(rooms) || 0,
        capacity: parseInt(capacity) || 0,
        category: category || 'Standard',
        imageUrl: uploadedImage
      };
      getMockHotelsStore().unshift(created);
      return res.status(201).json({
        message: 'Hotel created successfully (Mock Mode)',
        hotel: created
      });
    }

    // Validate required fields
    if (!cityName || !name || !location || rating === undefined || price === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const hotelData = {
      cityName,
      name,
      location,
      description,
      rating: parseFloat(rating),
      price: parseFloat(price),
      rooms: parseInt(rooms) || 0,
      capacity: parseInt(capacity) || 0,
      category: category || 'Standard',
      createdBy: req.user.id
    };

    // Handle multiple image uploads
    if (req.files && req.files.length > 0) {
      hotelData.imageUrl = `/uploads/${req.files[0].filename}`;
      hotelData.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    // Parse amenities if it's a JSON string
    if (amenities) {
      try {
        hotelData.amenities = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
      } catch (e) {
        hotelData.amenities = amenities;
      }
    }

    // Parse contact if it's a JSON string
    if (contact) {
      try {
        hotelData.contact = typeof contact === 'string' ? JSON.parse(contact) : contact;
      } catch (e) {
        hotelData.contact = contact;
      }
    }

    const hotel = new Hotel(hotelData);
    await hotel.save();

    res.status(201).json({
      message: 'Hotel created successfully',
      hotel: await hotel.populate('createdBy', 'name email')
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update hotel (admin only)
const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const { cityName, name, location, description, amenities, rating, price, rooms, capacity, category, contact } = req.body;

    if (process.env.MOCK_DATABASE === 'true') {
      const store = getMockHotelsStore();
      const idx = store.findIndex(h => h._id === id);
      if (idx === -1) {
        return res.status(404).json({ message: 'Hotel not found' });
      }
      store[idx] = {
        ...store[idx],
        ...(cityName ? { cityName } : {}),
        ...(name ? { name } : {}),
        ...(location ? { location } : {}),
        ...(description ? { description } : {}),
        ...(price !== undefined ? { price: Number(price) } : {}),
        ...(rating !== undefined ? { rating: Number(rating) } : {}),
        ...(category ? { category } : {}),
        ...(req.files && req.files.length > 0 ? { imageUrl: `/uploads/${req.files[0].filename}` } : {})
      };
      return res.json({
        message: 'Hotel updated successfully (Mock Mode)',
        hotel: store[idx]
      });
    }

    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    // Update fields
    if (cityName) hotel.cityName = cityName;
    if (name) hotel.name = name;
    if (location) hotel.location = location;
    if (description) hotel.description = description;
    if (rating !== undefined) hotel.rating = parseFloat(rating);
    if (price !== undefined) hotel.price = parseFloat(price);
    if (rooms !== undefined) hotel.rooms = parseInt(rooms);
    if (capacity !== undefined) hotel.capacity = parseInt(capacity);
    if (category) hotel.category = category;

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      // Delete old images if they exist
      if (hotel.images && hotel.images.length > 0) {
        hotel.images.forEach(img => {
          const oldImagePath = path.join(__dirname, '../', img);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        });
      }
      hotel.imageUrl = `/uploads/${req.files[0].filename}`;
      hotel.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    // Update amenities
    if (amenities) {
      try {
        hotel.amenities = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
      } catch (e) {
        hotel.amenities = amenities;
      }
    }

    // Update contact
    if (contact) {
      try {
        hotel.contact = typeof contact === 'string' ? JSON.parse(contact) : contact;
      } catch (e) {
        hotel.contact = contact;
      }
    }

    await hotel.save();

    res.json({
      message: 'Hotel updated successfully',
      hotel: await hotel.populate('createdBy', 'name email')
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete hotel (admin only)
const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockHotelsStore = getMockHotelsStore().filter(h => h._id !== id);
      return res.json({ message: 'Hotel deleted successfully (Mock Mode)' });
    }

    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    // Delete associated images
    if (hotel.imageUrl) {
      const imagePath = path.join(__dirname, '../', hotel.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    if (hotel.images && hotel.images.length > 0) {
      hotel.images.forEach(img => {
        const imagePath = path.join(__dirname, '../', img);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      });
    }

    await Hotel.findByIdAndDelete(id);

    res.json({ message: 'Hotel deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get hotels by city
const getHotelsByCity = async (req, res) => {
  try {
    const { cityName } = req.params;

    if (process.env.MOCK_DATABASE === 'true') {
      const hotels = getMockHotelsStore().filter(h => h.cityName.toLowerCase() === cityName.toLowerCase());
      return res.json(hotels);
    }

    const hotels = await Hotel.find({ cityName });
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  getHotelsByCity,
  mockHotels
};
