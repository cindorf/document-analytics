/**
 * ===========================================================================
 * APP.JS - Document Analytics Platform Main Application Server
 * ===========================================================================
 * Purpose: Main Express.js application server with environment-aware configuration
 * Dependencies: Express, MongoDB/Mongoose, Session management with MongoStore
 * Key Features:
 * - Environment-specific configuration (.env.development/.env.production)
 * - MongoDB connection with error handling
 * - Session management using MongoDB store
 * - Static file serving and EJS view engine
 * - Route organization for authentication and dashboard
 * - Development route debugging
 * Security Features:
 * - Environment variable validation
 * - Secure session configuration
 * - Process exit on critical failures
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const path = require('path');

// Load environment variables based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' 
  ? '.env.production' 
  : '.env.development';

// Load environment variables from the appropriate file  
require('dotenv').config({ path: envFile });

// Log which environment is loaded (remove in production)
if (process.env.NODE_ENV !== 'production') {
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📁 Config file: ${envFile}`);
}

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const app = express();

// Check environment variables
if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in environment variables');
  process.exit(1);
}
if (!process.env.SESSION_SECRET) {
  console.error('❌ SESSION_SECRET not found in environment variables');
  process.exit(1);
}

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log(`✅ Connected to MongoDB (${process.env.NODE_ENV || 'development'})`);
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
    }),
    cookie: { maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
  }),
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
app.use("/auth", authRoutes);
app.use("/dashboard", dashboardRoutes);

// Home route
app.get("/", (req, res) => {
  if (req.session.userId) {
    res.redirect("/dashboard");
  } else {
    res.render("login", { error: null });
  }
});

// Add this after your route imports but before starting the server
if (process.env.NODE_ENV !== 'production') {
  console.log('\n📋 Registered Routes:');
  app._router.stack.forEach(function(r) {
    if (r.route && r.route.path) {
      const methods = Object.keys(r.route.methods).join(', ').toUpperCase();
      console.log(`  ${methods} ${r.route.path}`);
    }
  });
  console.log(''); // Empty line for readability
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});
