require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');

const targetEmail = process.argv[2] || process.env.ADMIN_EMAIL;
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

async function makeAdmin() {
  if (!targetEmail) {
    console.error('Usage: node backend/make_admin.js <email>');
    process.exit(1);
  }
  if (!mongoUri) {
    console.error('Missing MONGO_URI (or MONGODB_URI) in environment.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to DB');

    const user = await User.findOneAndUpdate(
      { email: targetEmail },
      { $set: { isAdmin: true } },
      { new: true }
    );

    if (user) {
      console.log(`Successfully made ${user.email} an admin!`);
    } else {
      console.log(`User ${targetEmail} not found.`);
    }

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

makeAdmin();
