/**
 * ===========================================================================
 * AUTH.JS - Authentication Routes for Document Analytics Platform
 * ===========================================================================
 * Purpose: Handles user authentication (login, register, logout) with session management
 * Routes:
 * - GET /auth/login - Render login page
 * - GET /auth/register - Render registration page
 * - POST /auth/login - Process login with username/email and password
 * - POST /auth/register - Process new user registration with validation
 * - POST /auth/logout - Destroy session and redirect to home
 * Security Features:
 * - Password validation and comparison using bcrypt
 * - Duplicate user prevention (username/email uniqueness)
 * - Session management with user data storage
 * - Input validation and error handling
 * - Last login timestamp tracking
 * Dependencies: Express Router, User model with bcrypt password hashing
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Login page
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// Register page
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// Login POST
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.render('login', { error: 'Username and password are required' });
    }

    const user = await User.findOne({ 
      $or: [{ username }, { email: username }] 
    });

    if (!user) {
      return res.render('login', { error: 'Invalid username or password' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.render('login', { error: 'Invalid username or password' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Set session
    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.role = user.role;

    res.redirect('/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { error: 'An error occurred during login' });
  }
});

// Register POST
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      return res.render('register', { error: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.render('register', { error: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.render('register', { error: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.render('register', { error: 'Username or email already exists' });
    }

    // Create user
    const user = new User({ username, email, password });
    await user.save();

    // Auto-login
    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.role = user.role;

    res.redirect('/dashboard');
  } catch (error) {
    console.error('Registration error:', error);
    res.render('register', { error: 'An error occurred during registration' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
});

module.exports = router;