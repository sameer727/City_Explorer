const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 2000 // Timeout quickly if MongoDB is not running
    });
    console.log('MongoDB Connected ✅');
    process.env.MOCK_DATABASE = 'false';
  } catch (error) {
    console.warn('⚠️ MongoDB Connection Error:', error.message);
    console.warn('🛡️ Entering Mock Database Mode. No local MongoDB service required!');
    process.env.MOCK_DATABASE = 'true';
  }
};

module.exports = connectDB;
