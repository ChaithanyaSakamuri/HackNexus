const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the MONGODB_URI environment variable.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    
    // In production, database connection is critical, so we shut down
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.warn('Backend server running without active MongoDB connection (Local dev mode).');
    }
  }
};

module.exports = connectDB;
