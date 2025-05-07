// config/db.js

const mongoose = require('mongoose');
// Ensure dotenv is configured if you need process.env here,
// but it's better if MONGO_URI is guaranteed by the main index.js load.
// require('dotenv').config();

const mongoURI = process.env.MONGO_URI; // This relies on dotenv being loaded in index.js *before* this file is required.

if (!mongoURI) {
  console.error('FATAL ERROR: MONGO_URI is not defined. Ensure .env is loaded before requiring db.js.');
  process.exit(1);
}

// Define the function
const connectToDatabase = async () => {
  console.log('[db.js] Attempting to connect to MongoDB...'); // Log connection attempt
  try {
    // Connect using default options (no deprecated ones needed)
    await mongoose.connect(mongoURI);
    // Success log moved to 'connected' event listener for more accuracy
  } catch (error) {
    // This catch handles initial connection errors (e.g., wrong URI, auth failed)
    console.error('[db.js] MongoDB initial connection error:', error.message);
    console.error('[db.js] Full error details:', error); // Log full error object
    process.exit(1); // Exit on initial failure
  }
};

// Event listeners are crucial for monitoring connection state
mongoose.connection.on('connected', () => {
  console.log('[db.js] MongoDB connected successfully and connection established.');
});

mongoose.connection.on('error', (err) => {
  // This catches errors *after* the initial connection (e.g., network issues)
  console.error('[db.js] MongoDB runtime connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('[db.js] MongoDB connection disconnected.'); // Use warn for disconnect
});

mongoose.connection.on('reconnected', () => {
  console.log('[db.js] MongoDB connection reconnected.');
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
  try {
      await mongoose.connection.close();
      console.log('[db.js] MongoDB connection closed due to application termination (SIGINT)');
      process.exit(0);
  } catch (err) {
      console.error('[db.js] Error closing MongoDB connection during shutdown:', err);
      process.exit(1);
  }
});

// *** Log before export for debugging ***
console.log('[db.js] Exporting connectToDatabase. Type:', typeof connectToDatabase);

// Ensure you are exporting the function directly
module.exports = connectToDatabase;