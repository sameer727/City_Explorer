const express = require('express');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Public: Submit a new contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, contactNumber, message } = req.body;
    
    if (!name || !email || !contactNumber || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (process.env.MOCK_DATABASE === 'true') {
      const msg = {
        _id: `mock-msg-${Date.now()}`,
        name,
        email,
        contactNumber,
        message,
        createdAt: new Date()
      };
      global.mockMessages = global.mockMessages || [];
      global.mockMessages.unshift(msg);
      return res.status(201).json({ message: 'Message sent successfully' });
    }

    const newMessage = new Message({ name, email, contactNumber, message });
    await newMessage.save();

    res.status(201).json({ message: 'Message sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Protected: Admin only - Get all messages
router.get('/', auth, admin, async (req, res) => {
  try {
    if (process.env.MOCK_DATABASE === 'true') {
      global.mockMessages = global.mockMessages || [
        {
          _id: 'mock-msg-1',
          name: 'Sarah Jenkins',
          email: 'sarah.j@gmail.com',
          contactNumber: '+91 98765 43210',
          message: 'Inquiring about corporate group travel packages to Jaipur and Udaipur for 25 people.',
          createdAt: new Date(Date.now() - 3600000)
        },
        {
          _id: 'mock-msg-2',
          name: 'Vikram Malhotra',
          email: 'vikram.m@techcorp.in',
          contactNumber: '+91 91234 56789',
          message: 'Can I request a custom luxury itinerary for Taj Mahal & Agra Fort with private guide?',
          createdAt: new Date(Date.now() - 86400000)
        }
      ];
      return res.json(global.mockMessages);
    }

    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
