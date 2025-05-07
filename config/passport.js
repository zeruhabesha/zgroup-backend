const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const mongoose = require('mongoose');
const User = require('../models/User'); // Adjust path if necessary

// Ensure these are environment variables
const GOOGLE_CLIENT_ID_PASSPORT = process.env.GOOGLE_CLIENT_ID_PASSPORT; // Can be same or different from React app's client ID
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback'; // e.g., http://localhost:3005/auth/google/callback

passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID_PASSPORT,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: CALLBACK_URL
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      if (!user) {
        user = await User.create({
          googleId: profile.id,
          email: profile.emails && profile.emails[0] ? profile.emails[0].value : null, // Handle missing email
          name: profile.displayName,
          picture: profile.photos && profile.photos[0] ? profile.photos[0].value : null // Handle missing photo
        });
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id); // user.id is the Mongoose _id
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;