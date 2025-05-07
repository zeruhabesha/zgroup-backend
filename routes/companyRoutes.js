const express = require('express');
const {
  createCompany,
  getAllCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
  getCompanyBycatagoryId
} = require('../controllers/companyController');
const verifyToken = require('../middleware/verifyToken');
const path = require('path');
const fs = require('fs');
const Company = require('../models/Company');
const { addReview } = require('../controllers/reviewController');
const verifyGoogleToken = require('../middleware/verifyGoogleToken');

const router = express.Router();

// POST route to create a new company
router.post('/', verifyToken, createCompany);

// GET route to fetch all companies
router.get('/', getAllCompanies);

// GET route to fetch a company by ID
router.get('/:id', getCompanyById);

// PUT route to update a company by ID
router.put('/:id', verifyToken, updateCompany);

// DELETE route to remove a company by ID
router.delete('/:id', verifyToken, deleteCompany);

// POST route to add a review to a company
router.post('/:id/reviews', verifyGoogleToken, addReview);

// Route to get media file by promotion setup ID
router.get('/company/:id/logoUrl', async (req, res) => {
  const { id } = req.params;

  try {
    const company = await Company.findById(id);

    if (!company || !company.logoUrl || !company.logoUrl.path) {
      return res.status(404).json({ message: 'Media not found' });
    }

    // Use path.join to get the correct absolute path
    const mediaPath = path.join(__dirname, '..', company.logoUrl.path);

    if (!fs.existsSync(mediaPath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.sendFile(mediaPath, (err) => {
      if (err) {
        res.status(500).json({ message: 'Error serving file', error: err });
      }
    });
  } catch (error) {
    console.error('Error retrieving media:', error);
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;
