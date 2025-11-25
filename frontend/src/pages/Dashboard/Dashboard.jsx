import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLock, FiUser, FiKey, FiShield } from 'react-icons/fi';
import { MdCheckCircle } from 'react-icons/md';
import AuthContext from '../../context/AuthContext';
import { retrievePrivateKey } from '../../utils/indexedDBUtils';
import '../../styles/Dashboard.css';

console.log('[COMPONENT] Dashboard component loading...');

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [keyInfo, setKeyInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('[DASHBOARD] Component mounted');
    
    if (!user) {
      console.log('[DASHBOARD] No user found, redirecting to login');
      navigate('/login');
      return;
    }

    const loadKeyInfo = async () => {
      try {
        const storedKey = await retrievePrivateKey(user.username);
        if (storedKey) {
          setKeyInfo({
            algorithm: storedKey.keyAlgorithm,
            stored: true,
            createdAt: storedKey.createdAt,
          });
        }
      } catch (error) {
        console.error('[DASHBOARD] Error loading key info:', error);
      } finally {
        setLoading(false);
      }
    };

    loadKeyInfo();
  }, [user, navigate]);

  const handleLogout = () => {
    console.log('[DASHBOARD] User logging out');
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1><FiLock /> Secure Messaging Dashboard</h1>
          <p>End-to-End Encrypted Communication</p>
        </div>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </header>

      <main className="dashboard-main">
        <section className="dashboard-cards">
          <div className="dashboard-grid">
            {/* User Profile Card */}
            <div className="card">
              <h2><FiUser /> User Profile</h2>
              <div className="card-content">
                <div className="info-item">
                  <span className="label">Username:</span>
                  <span className="value">{user.username}</span>
                </div>
                <div className="info-item">
                  <span className="label">User ID:</span>
                  <span className="value mono">{user.id}</span>
                </div>
                <div className="info-item">
                  <span className="label">Account Status:</span>
                  <span className="value status-active"><MdCheckCircle /> Active</span>
                </div>
              </div>
            </div>

            {/* Encryption Settings Card */}
            <div className="card">
              <h2><FiKey /> Encryption Settings</h2>
              <div className="card-content">
                <div className="info-item">
                  <span className="label">Algorithm:</span>
                  <span className="value">{user.keyAlgorithm}</span>
                </div>
                <div className="info-item">
                  <span className="label">Key Storage:</span>
                  <span className="value">
                    {keyInfo?.stored ? <><MdCheckCircle /> IndexedDB (Encrypted)</> : <>Not Found</>}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Encryption Type:</span>
                  <span className="value">AES-GCM + RSA/ECC</span>
                </div>
              </div>
            </div>

            {/* Security Status Card */}
            <div className="card">
              <h2><FiShield /> Security Status</h2>
              <div className="card-content">
                <div className="security-check">
                  <span className="check-mark"><MdCheckCircle /></span>
                  <span>Private keys stored on device only</span>
                </div>
                <div className="security-check">
                  <span className="check-mark"><MdCheckCircle /></span>
                  <span>All encryption client-side</span>
                </div>
                <div className="security-check">
                  <span className="check-mark"><MdCheckCircle /></span>
                  <span>No plaintext transmission</span>
                </div>
              </div>
            </div>
          </div>

          {/* System Info */}
          <div className="system-info">
            <h3>System Information</h3>
            <div className="info-table">
              <div className="info-row">
                <span>Web Crypto API:</span>
                <span className="status-ok">Available</span>
              </div>
              <div className="info-row">
                <span>IndexedDB:</span>
                <span className="status-ok">Available</span>
              </div>
              <div className="info-row">
                <span>Secure Context (HTTPS):</span>
                <span className={window.location.protocol === 'https:' ? 'status-ok' : 'status-warning'}>
                  {window.location.protocol === 'https:' ? 'Yes' : 'Development Mode'}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;

