const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Create a new admin
const createAdmin = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = new Admin({
      username,
      email,
      password: hashedPassword,
      role
    });

    await newAdmin.save();
    res.status(201).json({ message: 'Admin created successfully', newAdmin });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Get all admins
const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find();
    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Get an admin by ID
const getAdminById = async (req, res) => {
  const { id } = req.params;

  try {
    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Update an admin by ID
const updateAdmin = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  try {
    const admin = await Admin.findByIdAndUpdate(id, updateData, { new: true });

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.status(200).json({ message: 'Admin updated successfully', admin });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Delete an admin by ID
const deleteAdmin = async (req, res) => {
  const { id } = req.params;

  try {
    const admin = await Admin.findByIdAndDelete(id);

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.status(200).json({ message: 'Admin deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// controllers/adminController.js

const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  console.log(`[adminLogin] Attempting login for email: ${email}`); // Log incoming email

  try {
    // Find the admin by email
    const admin = await Admin.findOne({ email }); // Make sure your model finds the user correctly

    if (!admin) {
      console.log(`[adminLogin] Admin not found for email: ${email}`); // Log if not found
      // Consider returning 404 might be slightly better practice here, but 400 is common too
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    console.log(`[adminLogin] Found admin: ${admin.email}. Comparing provided password against stored hash...`); // Log found user

    // Compare passwords
    const isMatch = await bcrypt.compare(password, admin.password);

    console.log(`[adminLogin] Password match result for ${email}: ${isMatch}`); // Log the result of comparison

    if (!isMatch) {
      console.log(`[adminLogin] Password mismatch for email: ${email}`); // Log mismatch
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token (rest of your code)
    console.log(`[adminLogin] Login successful for ${email}. Generating token...`);
    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES }
    );

    res.status(200).json({ token, admin: { id: admin._id, email: admin.email, username: admin.username, role: admin.role } }); // Don't send the whole admin object with hash

  } catch (error) {
    console.error(`[adminLogin] Server error during login for ${email}:`, error); // Log server errors
    res.status(500).json({ message: 'Server error during login process', error: error.message });
  }
};

module.exports = {
  createAdmin,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
  adminLogin
};
