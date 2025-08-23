/**
 * ===========================================================================
 * USER.JS - User Model for Document Analytics Platform
 * ===========================================================================
 * Purpose: MongoDB schema and authentication methods for user accounts
 * Schema Fields:
 * - username: Unique username (3-30 chars, trimmed)
 * - email: Unique email (lowercase, trimmed, required)
 * - password: Hashed password (min 6 chars, bcrypt with configurable rounds)
 * - role: User role enum ["user", "admin"] with default "user"
 * - createdAt: Account creation timestamp
 * - lastLogin: Last successful login timestamp
 * Security Features:
 * - Pre-save password hashing with bcrypt (configurable salt rounds)
 * - Password comparison method using bcrypt.compare
 * - Input validation and sanitization
 * - Unique constraints on username and email
 * Methods:
 * - comparePassword(candidatePassword): Async method to verify passwords
 * Dependencies: Mongoose, bcrypt
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
  },
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
