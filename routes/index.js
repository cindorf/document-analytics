/**
 * ===========================================================================
 * INDEX.JS - Home Page Routes for Document Analytics Platform
 * ===========================================================================
 * Purpose: Basic home page routing (currently minimal functionality)
 * Routes:
 * - GET / - Render home/index page with platform title
 * Note: This file appears to be a placeholder as the main routing 
 *       is handled in app.js with conditional redirect to dashboard/login
 * Dependencies: Express Router
 * Author: Generated for Document Analytics Platform  
 * Date: 7/25/2025
 * ===========================================================================
 */

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { 
    title: 'Document Analytics Platform',
    user: req.user 
  });
});

module.exports = router;