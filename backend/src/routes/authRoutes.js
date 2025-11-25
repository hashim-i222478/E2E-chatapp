const router = require('express').Router();
const { register, login, getPublicKey } = require('../controllers/authController');

console.log('[Routes] Auth routes loading...');

// Register route
router.post('/register', async (req, res) => {
  console.log('[ROUTE] POST /api/v1/auth/register');
  await register(req, res);
});

// Login route
router.post('/login', async (req, res) => {
  console.log('[ROUTE] POST /api/v1/auth/login');
  await login(req, res);
});

// Get public key route
router.get('/public-key/:username', async (req, res) => {
  console.log('[ROUTE] GET /api/v1/auth/public-key/:username');
  await getPublicKey(req, res);
});

console.log('[Routes] Auth routes loaded');

module.exports = router;
