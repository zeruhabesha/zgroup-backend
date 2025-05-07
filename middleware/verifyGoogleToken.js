const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User'); // Import your User model

// Ensure your Google Client ID is correctly sourced (e.g., from .env)
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '448935705060-f489jminhg9pa6da78ghkjmdvnqcm8a2.apps.googleusercontent.com';
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

async function verifyGoogleToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided (Authorization header missing)' });
  }

  const tokenParts = authHeader.split(' ');
  if (tokenParts.length !== 2 || tokenParts[0].toLowerCase() !== 'bearer') {
    return res.status(401).json({ message: 'Invalid token format. Expected "Bearer <token>".' });
  }
  const token = tokenParts[1];

  if (!token) {
    return res.status(401).json({ message: 'No token extracted from Authorization header' });
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID, // Specify your backend's Client ID
    });
    const payload = ticket.getPayload();

    if (!payload) {
        return res.status(401).json({ message: 'Invalid Google token: Payload missing' });
    }

    // Find or create user in your database
    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
      user = new User({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture, // Ensure field name matches your User model
      });
      await user.save();
    }

    // Attach the Mongoose user document to the request object
    // This makes the full user object (including its _id) available in controllers
    req.user = user;

    next();
  } catch (error) {
    console.error('Google token verification error:', error);
    let errorMessage = 'Invalid Google token';
    if (error.message.includes('Token used too late') || error.message.includes('Token expired')) {
        errorMessage = 'Google token has expired. Please sign in again.';
    } else if (error.message.includes('Invalid audience')) {
        errorMessage = 'Google token audience mismatch. Ensure token is for this application.';
    }
    return res.status(401).json({ message: errorMessage, errorDetail: error.message });
  }
}

module.exports = verifyGoogleToken;