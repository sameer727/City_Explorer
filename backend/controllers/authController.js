const User = require('../models/User');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

function matchesEnvAdmin(email, password) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || !email || !password) return false;

  const emailMatch = String(email).trim().toLowerCase() === String(adminEmail).trim().toLowerCase();
  const a = Buffer.from(String(password));
  const b = Buffer.from(String(adminPassword));
  const passMatch = a.length === b.length && crypto.timingSafeEqual(a, b);
  return emailMatch && passMatch;
}

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockUsers = global.mockUsers || [];
      if (global.mockUsers.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
        return res.status(400).json({ message: 'User already exists' });
      }
      global.mockUsers.push({
        id: `mock-user-${Date.now()}`,
        name: name || 'Explorer',
        email,
        password,
        isAdmin: false
      });
      return res.status(201).json({ message: 'User registered successfully (Mock Mode)' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user — isAdmin is NEVER set from request body; defaults to false.
    // Admin access can only be granted manually via the make_admin.js script.
    const user = new User({ name, email, password: hashedPassword, isAdmin: false });
    await user.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const jwtSecret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_here_change_this_in_production';

    // Optional environment-configured admin login (never hardcoded in source)
    if (matchesEnvAdmin(email, password)) {
      const token = jwt.sign(
        {
          id: 'env-admin',
          name: process.env.ADMIN_NAME || 'Admin',
          email: String(email).trim(),
          isAdmin: true
        },
        process.env.MOCK_DATABASE === 'true' ? jwtSecret : process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      return res.json({ message: 'Admin login successful', token });
    }

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockUsers = global.mockUsers || [];
      const registered = global.mockUsers.find(
        (u) => u.email.toLowerCase() === String(email).toLowerCase()
      );
      if (registered && registered.password !== password) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      if (
        process.env.ADMIN_EMAIL &&
        String(email).trim().toLowerCase() === String(process.env.ADMIN_EMAIL).trim().toLowerCase()
      ) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const userPayload = registered
        ? { id: registered.id, name: registered.name, email: registered.email, isAdmin: registered.isAdmin }
        : {
            id: 'mock-user-123',
            name: email ? email.split('@')[0] : 'Explorer',
            email: email || 'explorer@cityexplorer.app',
            isAdmin: false
          };
      const token = jwt.sign(userPayload, jwtSecret, { expiresIn: '24h' });
      return res.json({ message: 'Login successful (Mock Mode)', token });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token (24 hours expiration)
    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ message: 'Login successful', token });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { register, login };
