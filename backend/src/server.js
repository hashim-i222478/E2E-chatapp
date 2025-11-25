// Load environment variables
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

// Main server file
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

console.log('[SERVER] Initializing server...');

const app = express();

// Connect to database
connectDB();

// Middleware
console.log('[SERVER] Setting up middleware...');
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.path}`);
  next();
});

// Routes
console.log('[SERVER] Loading routes...');
app.use('/api/v1', require('./routes'));

// Health check route
app.get('/health', (req, res) => {
  console.log('[HEALTH] Health check endpoint called');
  res.status(200).json({ message: 'Server is running', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[ERROR] Unhandled error:', err.message);
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

// 404 handler
app.use((req, res) => {
  console.log('[404] Route not found:', req.path);
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[SERVER] Server running on port ${PORT}`);
  console.log(`[SERVER] Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
