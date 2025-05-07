const mongoose = require('mongoose');
const Review = require('../models/Review');
// User model is not directly needed here anymore if verifyGoogleToken handles user creation/retrieval

const addReview = async (req, res) => {
  const { id: companyId } = req.params; // company id
  const { rating, comment } = req.body;

  // req.user is populated by verifyGoogleToken middleware and is a Mongoose User document
  if (!req.user || !req.user._id) {
    // This case should ideally be caught by verifyGoogleToken itself
    return res.status(401).json({ message: 'User not authenticated.' });
  }
  const userId = req.user._id; // Get the database _id of the authenticated user

  if (rating === undefined || rating === null || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating is required and must be between 1 and 5.' });
  }
  // Comment can be optional based on your schema, but good to check if present
  // if (!comment) {
  //   return res.status(400).json({ message: 'Comment is required.' });
  // }

  try {
    const review = new Review({
      company: companyId,
      user: userId, // Use the User's ObjectId from your database
      rating,
      comment,
      // imageUrl: req.body.imageUrl, // If you implement image uploads
    });
    await review.save();

    // Optionally, populate user details if you want to return them
    const populatedReview = await Review.findById(review._id).populate('user', 'name picture');
    res.status(201).json(populatedReview || review);

  } catch (error) {
    console.error('Error saving review:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Validation Error', errors: error.errors });
    }
    res.status(500).json({ message: 'Error saving review', error: error.message });
  }
};

module.exports = { addReview };