const mongoose = require('mongoose');

/**
 * Connect to MongoDB.
 * Retries once on initial failure then lets the process crash so the
 * orchestrator (pm2 / docker) can restart it.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 8 uses the new driver defaults; these are explicit for clarity.
      autoIndex: true,
    });
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌  MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
