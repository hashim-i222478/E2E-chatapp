const bcrypt = require('bcrypt');
const { User } = require('../models');

console.log('[Controller] Auth controller loading...');

// Register Controller
const register = async (req, res) => {
  try {
    console.log('[AUTH] Register request received:', {
      username: req.body.username,
      keyAlgorithm: req.body.keyAlgorithm,
    });

    const { username, password, publicKey, keyAlgorithm } = req.body;

    // Validation
    if (!username || !password || !publicKey || !keyAlgorithm) {
      console.log('[AUTH] Missing required fields');
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 8) {
      console.log('[AUTH] Password too short');
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      console.log('[AUTH] Username already exists:', username);
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Hash password with bcrypt
    console.log('[AUTH] Hashing password with bcrypt...');
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('[AUTH] Password hashed successfully');

    // Create new user
    const newUser = new User({
      username,
      password: hashedPassword,
      publicKey,
      keyAlgorithm,
    });

    await newUser.save();
    console.log('[AUTH] New user registered:', username);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: newUser._id,
        username: newUser.username,
        keyAlgorithm: newUser.keyAlgorithm,
      },
    });
  } catch (error) {
    console.error('[AUTH] Registration error:', error.message);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// Login Controller
const login = async (req, res) => {
  try {
    console.log('[AUTH] Login request received:', { username: req.body.username });

    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      console.log('[AUTH] Missing username or password');
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      console.log('[AUTH] User not found:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare passwords
    console.log('[AUTH] Comparing passwords...');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log('[AUTH] Invalid password for user:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('[AUTH] Login successful for user:', username);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        keyAlgorithm: user.keyAlgorithm,
        publicKey: user.publicKey,
      },
    });
  } catch (error) {
    console.error('[AUTH] Login error:', error.message);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// Get user public key
const getPublicKey = async (req, res) => {
  try {
    console.log('[AUTH] Get public key request for user:', req.params.username);

    const { username } = req.params;
    const user = await User.findOne({ username });

    if (!user) {
      console.log('[AUTH] User not found:', username);
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('[AUTH] Public key retrieved for:', username);

    res.status(200).json({
      success: true,
      username: user.username,
      publicKey: user.publicKey,
      keyAlgorithm: user.keyAlgorithm,
    });
  } catch (error) {
    console.error('[AUTH] Get public key error:', error.message);
    res.status(500).json({ message: 'Failed to retrieve public key', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getPublicKey,
};
