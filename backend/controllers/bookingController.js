const Booking = require('../models/Booking');
const jwt = require('jsonwebtoken');

// Sample default mock bookings
const defaultMockBookings = [
  {
    _id: 'mock-booking-1',
    user: 'mock-user-123',
    userName: 'Explorer',
    userEmail: 'explorer@cityexplorer.app',
    hotel: {
      _id: 'mock-hotel-1',
      name: 'The Taj Mahal Palace',
      cityName: 'Mumbai',
      location: 'Colaba, near Gateway of India',
      imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
    },
    checkInDate: new Date(Date.now() + 86400000 * 3),
    checkOutDate: new Date(Date.now() + 86400000 * 6),
    guests: 2,
    totalPrice: 45000,
    status: 'confirmed',
    createdAt: new Date()
  },
  {
    _id: 'mock-booking-2',
    user: 'mock-user-123',
    userName: 'Explorer',
    userEmail: 'explorer@cityexplorer.app',
    hotel: {
      _id: 'mock-hotel-5',
      name: 'Rambagh Palace',
      cityName: 'Jaipur',
      location: 'Bhawani Singh Road',
      imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80'
    },
    checkInDate: new Date(Date.now() + 86400000 * 10),
    checkOutDate: new Date(Date.now() + 86400000 * 12),
    guests: 2,
    totalPrice: 50000,
    status: 'confirmed',
    createdAt: new Date()
  }
];

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    if (process.env.MOCK_DATABASE === 'true') {
      if (!global.mockBookings) {
        global.mockBookings = [...defaultMockBookings];
      }
      return res.json(global.mockBookings);
    }

    const userId = req.user.id;
    const bookings = await Booking.find({ user: userId }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { hotel, checkInDate, checkOutDate, guests, totalPrice } = req.body;

    if (process.env.MOCK_DATABASE === 'true') {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkOut <= checkIn) {
        return res.status(400).json({ message: 'Check-out date must be after check-in date' });
      }
      const booking = {
        _id: `mock-booking-${Date.now()}`,
        user: req.user?.id || 'mock-user-123',
        userName: req.user?.name || 'Explorer',
        userEmail: req.user?.email || 'explorer@cityexplorer.app',
        hotel: typeof hotel === 'string'
          ? { _id: hotel, name: 'Luxury Hotel Stay', cityName: 'City Explorer', imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' }
          : hotel,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guests: Number(guests) || 1,
        totalPrice: Number(totalPrice),
        status: 'confirmed',
        createdAt: new Date()
      };
      global.mockBookings = global.mockBookings || [...defaultMockBookings];
      global.mockBookings.unshift(booking);
      return res.status(201).json(booking);
    }

    const userId = req.user.id;

    if (!hotel || !checkInDate || !checkOutDate || !totalPrice) {
      return res.status(400).json({ message: 'Missing required booking information' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    if (nights <= 0) {
      return res.status(400).json({ message: 'Invalid dates' });
    }

    const booking = new Booking({
      user: userId,
      hotel,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guests: guests || 1,
      totalPrice
    });

    await booking.save();
    res.status(201).json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid booking data', details: error.message });
    }
    res.status(500).json({ message: 'Server error', detail: error.message });
  }
};

// Cancel a booking
exports.cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockBookings = global.mockBookings || [...defaultMockBookings];
      const booking = global.mockBookings.find(b => b._id === bookingId);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      booking.status = 'cancelled';
      return res.json({ message: 'Booking cancelled successfully' });
    }

    const userId = req.user.id;

    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Cannot cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
};