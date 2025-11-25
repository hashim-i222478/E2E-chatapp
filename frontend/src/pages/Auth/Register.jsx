import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLock, FiUser, FiKey, FiRotateCw, FiSettings, FiEye, FiEyeOff } from 'react-icons/fi';
import AuthContext from '../../context/AuthContext';
import '../../styles/Auth.css';

console.log('[COMPONENT] Register component loading...');

function Register() {
  const navigate = useNavigate();
  const { register, loading, error } = useContext(AuthContext);
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    keyAlgorithm: 'RSA-2048',
  });

  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log('[REGISTER] Form field changed:', name);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setLocalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[REGISTER] Register form submitted');

    // Validation
    if (!formData.username.trim()) {
      console.log('[REGISTER] Username is empty');
      setLocalError('Username is required');
      return;
    }

    if (formData.username.length < 3) {
      console.log('[REGISTER] Username too short');
      setLocalError('Username must be at least 3 characters');
      return;
    }

    if (!formData.password) {
      console.log('[REGISTER] Password is empty');
      setLocalError('Password is required');
      return;
    }

    if (formData.password.length < 8) {
      console.log('[REGISTER] Password too short');
      setLocalError('Password must be at least 8 characters');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      console.log('[REGISTER] Passwords do not match');
      setLocalError('Passwords do not match');
      return;
    }

    try {
      console.log('[REGISTER] Attempting registration...');
      await register(
        formData.username,
        formData.password,
        formData.keyAlgorithm
      );

      console.log('[REGISTER] Registration successful, redirecting to dashboard');
      setLocalSuccess('Registration successful! Redirecting...');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error('[REGISTER] Registration error:', err.message);
      setLocalError(error || 'Registration failed. Please try again.');
    }
  };

  console.log('[COMPONENT] Register component rendered');

  return (
    <div className="auth-container">
      <div className="auth-bg-circle circle-1" />
      <div className="auth-bg-circle circle-2" />

      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-wrapper"><FiLock size={32} /></div>
          <h1>Create Account</h1>
          <p className="auth-subtitle">Secure End-to-End Encrypted Messaging</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <div className="input-wrapper">
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a username"
                disabled={loading}
                required
              />
              <span className="input-icon"><FiUser /></span>
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
              <span className="input-icon"><FiKey /></span>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-wrapper">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
              <span className="input-icon"><FiRotateCw /></span>
            </div>
          </div>

          {/* Key Algorithm */}
          <div className="form-group">
            <label htmlFor="keyAlgorithm">Encryption Algorithm</label>
            <div className="input-wrapper">
              <select
                id="keyAlgorithm"
                name="keyAlgorithm"
                value={formData.keyAlgorithm}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="RSA-2048">RSA-2048 (Recommended)</option>
                <option value="RSA-3072">RSA-3072 (Higher Security)</option>
                <option value="ECC-P256">ECC P-256 (Fast)</option>
                <option value="ECC-P384">ECC P-384 (Secure)</option>
              </select>
              <span className="input-icon"><FiSettings /></span>
            </div>
          </div>

          {/* Error Message */}
          {(localError || error) && (
            <div className="message-container error-message">
              {localError || error}
            </div>
          )}

          {/* Success Message */}
          {localSuccess && (
            <div className="message-container success-message">
              {localSuccess}
            </div>
          )}

          {/* Submit Button */}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <p className="auth-footer">
          Already have an account?{' '}
          <a href="/login" className="auth-link">
            Login here
          </a>
        </p>
      </div>

      {/* Security Info */}
      <div className="security-info">
        <h3><FiLock /> Security Features</h3>
        <ul>
          <li>End-to-end encryption for all messages</li>
          <li>Private keys never leave your device</li>
          <li>AES-GCM symmetric encryption</li>
          <li>RSA/ECC asymmetric key exchange</li>
        </ul>
      </div>
    </div>
  );
}

export default Register;
