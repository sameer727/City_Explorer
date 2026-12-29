require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const cityRoutes = require('./routes/cities');
const attractionRoutes = require('./routes/attractions');
const hotelRoutes = require('./routes/hotels');
const messageRoutes = require('./routes/messages');
const bookingRoutes = require('./routes/bookings');

const app = express();

// Middleware
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  'https://cityexplorer-black.vercel.app,https://city-explorer.antideploy.app,http://localhost:5173,http://localhost:5000'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://images.unsplash.com',
          'https://*.googleusercontent.com',
          'https://server.arcgisonline.com',
          'https://*.basemaps.cartocdn.com',
          'https://*.tile.openstreetmap.org',
          'https://tile.openstreetmap.org'
        ],
        connectSrc: ["'self'", 'https://nominatim.openstreetmap.org', 'https://api.open-meteo.com'],
        frameSrc: ["'self'", 'https://www.google.com']
      }
    },
    frameguard: { action: 'sameorigin' },
    hsts: { maxAge: 31536000, includeSubDomains: true },
    noSniff: true
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to database (skip 2s localhost timeout on Vercel when MONGO_URI is unset)
if (process.env.VERCEL && !process.env.MONGO_URI) {
  process.env.MOCK_DATABASE = 'true';
} else {
  connectDB();
}

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to City Explorer API 🏙️',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/register',
        login: 'POST /api/login'
      },
      cities: {
        getAll: 'GET /api/cities (public)'
      },
      attractions: {
        getAll: 'GET /api/attractions (protected)',
        addReview: 'POST /api/attractions/review (protected)',
        getReviews: 'GET /api/attractions/reviews/:attractionId (protected)',
        addFavorites: 'POST /api/attractions/favorites (protected)',
        getFavorites: 'GET /api/attractions/favorites (protected)'
      },
      bookings: {
        getUserBookings: 'GET /api/bookings (protected)',
        createBooking: 'POST /api/bookings (protected)',
        cancelBooking: 'PATCH /api/bookings/:id/cancel (protected)'
      }
    },
    note: 'Protected routes require Authorization header with Bearer token'
  });
});

// Routes
app.use('/api', authRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/attractions', attractionRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/bookings', bookingRoutes);

// Serve built frontend in production
const fs = require('fs');
const frontendDist = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} 🚀`);
  });
}

module.exports = app;
