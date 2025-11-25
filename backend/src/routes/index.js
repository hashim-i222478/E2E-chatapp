// Main router file
const router = require('express').Router();

console.log('[Routes] Main router loading...');

// Import route files
const authRoutes = require('./authRoutes');

// Use routes
router.use('/auth', authRoutes);

console.log('[Routes] Main router loaded');

module.exports = router;
