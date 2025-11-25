const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username must not exceed 30 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
    },
    publicKey: {
      type: String,
      required: [true, 'Public key is required'],
    },
    keyAlgorithm: {
      type: String,
      enum: ['RSA-2048', 'RSA-3072', 'ECC-P256', 'ECC-P384'],
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

console.log('[Model] User schema defined');

module.exports = mongoose.model('User', userSchema);
