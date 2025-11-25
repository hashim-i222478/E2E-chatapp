import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLock, FiUser, FiKey, FiEye, FiEyeOff } from 'react-icons/fi';
import AuthContext from '../../context/AuthContext';
import '../../styles/Auth.css';

console.log('[COMPONENT] Login component loading...');

function Login() {
  const navigate = useNavigate();
  const { login, loading, error } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log('[LOGIN] Form field changed:', name);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setLocalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[LOGIN] Login form submitted');

    // Validation
    if (!formData.username.trim()) {
      console.log('[LOGIN] Username is empty');
      setLocalError('Username is required');
      return;
    }

    if (!formData.password) {
      console.log('[LOGIN] Password is empty');
      setLocalError('Password is required');
      return;
    }

    try {
      console.log('[LOGIN] Attempting login...');
      await login(formData.username, formData.password);
      console.log('[LOGIN] Login successful, redirecting to dashboard');
      setLocalSuccess('Login successful! Redirecting...');
     
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error('[LOGIN] Login error:', err.message);
      setLocalError(error || 'Login failed. Please try again.');
    }
  };

  console.log('[COMPONENT] Login component rendered');

  return (
    <div className="auth-container">
      <div className="auth-bg-circle circle-1" />
      <div className="auth-bg-circle circle-2" />

      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-wrapper"><FiLock size={32} /></div>
          <h1>Welcome Back</h1>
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
                placeholder="Enter your username"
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
                placeholder="Enter your password"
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
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Register Link */}
        <p className="auth-footer">
          Don't have an account?{' '}
          <a href="/register" className="auth-link">
            Register here
          </a>
        </p>
      </div>

      {/* Security Info */}
      <div className="security-info">
        <h3><FiLock /> Your Data is Protected</h3>
        <ul>
          <li>Device-side encryption</li>
          <li>Server cannot decrypt messages</li>
          <li>Military-grade AES-GCM</li>
          <li>No plaintext transmission</li>
        </ul>
      </div>
    </div>
  );
}

export default Login;
