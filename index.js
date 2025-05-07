// Load environment variables from .env file - MUST BE FIRST!
const dotenv = require('dotenv');
const dotenvResult = dotenv.config(); // Load .env
if (dotenvResult.error) {
    console.error("Error loading .env file:", dotenvResult.error);
    // Consider exiting if essential vars are missing, depending on your setup
    // process.exit(1);
}
console.log('[index.js] dotenv configured.'); // Log dotenv status

// --- Now require other modules ---
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const verifyToken = require('./middleware/verifyToken');
const path = require('path');
const twilio = require('twilio');

// --- Require the database connection function ---
console.log('[index.js] Requiring ./config/db...');
let connectToDatabase; // Declare variable
try {
    connectToDatabase = require('./config/db'); // Assign inside try block
    console.log('[index.js] Required ./config/db. Type:', typeof connectToDatabase);
    // console.log('[index.js] Value of connectToDatabase:', connectToDatabase); // Uncomment to see the actual value if needed
} catch (requireError) {
    console.error("[index.js] FATAL ERROR: Could not require './config/db'. Check path and file integrity.", requireError);
    process.exit(1); // Exit if DB module can't be loaded
}


// --- Initialize Express app ---
const app = express();
console.log('[index.js] Express app initialized.');

// --- Connect to MongoDB ---
// Check if the required module is actually a function before calling
if (typeof connectToDatabase === 'function') {
    console.log('[index.js] Calling connectToDatabase()...');
    connectToDatabase(); // Call the imported function
} else {
    console.error(`[index.js] FATAL ERROR: connectToDatabase is not a function (Type: ${typeof connectToDatabase}). Check export/import.`);
    process.exit(1); // Exit if it's not a function
}

// --- Middleware ---
// ** UNCOMMENTED CORS - Make sure CLIENT_URL is set in .env **
const corsOptions = {
  origin: 'http://localhost:3002',
  credentials: true,
};
app.use(cors(corsOptions));

console.log(`[index.js] CORS enabled for origin: ${process.env.CLIENT_URL}`);

app.use(express.json()); // Parse JSON bodies
console.log('[index.js] JSON body parser enabled.');

// --- Twilio Configuration ---
let twilioClient;
try {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
    console.warn("Warning: Missing required Twilio environment variables. SMS functionality will be disabled."); // Use warn
  } else {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log("[index.js] Twilio client initialized.");
  }
} catch (error) {
  console.error("[index.js] Error initializing Twilio client:", error.message);
}

// --- Route Imports ---
const adminRoutes = require('./routes/adminRoutes');
const companyRoutes = require('./routes/companyRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const promotionSetupRoutes = require('./routes/promotionSetupRoutes');
console.log('[index.js] Route modules imported.');

// --- Serve Static Files ---
const uploadsPath = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsPath));
console.log(`[index.js] Serving static files from ${uploadsPath}`);

// --- API Routes ---
console.log('[index.js] Defining API routes...');
// Example route for sending SMS (ensure twilioClient check is robust)
app.post('/api/send-sms', verifyToken, (req, res) => {
  if (!twilioClient) {
      return res.status(503).json({ success: false, error: "SMS service is unavailable due to configuration error." });
  }
  const { to, message } = req.body;
  if (!to || !message) {
      return res.status(400).json({ success: false, error: "Missing 'to' or 'message' in request body." });
  }
  twilioClient.messages.create({ /* ... payload ... */ })
    .then((msg) => { /* ... success handling ... */ })
    .catch((err) => { /* ... error handling ... */ });
});

app.use('/api/admins', adminRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/promotions', promotionSetupRoutes);
console.log('[index.js] API routes defined.');

// --- Static Files and Catch-all Route (for React Router) ---
const buildPath = path.join(__dirname, 'client/build');
if (require('fs').existsSync(buildPath)) {
  app.use(express.static(buildPath));
  console.log(`[index.js] Serving static React build from ${buildPath}`);
  app.get('*', (req, res) => {
    // Check if the request looks like an API call to prevent sending index.html wrongly
    if (!req.path.startsWith('/api/') && !req.path.startsWith('/uploads/')) {
        res.sendFile(path.resolve(buildPath, 'index.html'));
    } else {
        // If it's an unmatched API/uploads route, let it fall through to 404 or error handler
        // This part might need adjustment depending on how you want to handle unmatched API routes
        res.status(404).json({ message: 'API endpoint not found' });
    }
  });
} else {
  console.warn("[index.js] React build directory not found at:", buildPath);
  app.get('/', (req, res) => {
      res.send('API is running. React client build not found.');
  });
}

// --- Error Handling Middleware (Keep this last) ---
app.use((err, req, res, next) => {
  console.error("[index.js] Unhandled Error:", err.stack); // Log the full stack trace
  // Prevent sensitive stack trace leak in production
  const errorResponse = {
      message: err.message || 'Something went wrong!',
      // Only include stack in development
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  };
  res.status(err.status || 500).json(errorResponse);
});

// --- Start the Server ---
const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`[index.js] Server running successfully on port ${PORT}`);
  console.log(`[index.js] Waiting for MongoDB connection events...`);
});