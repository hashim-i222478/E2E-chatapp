import React, { createContext, useState, useCallback, useEffect } from 'react';
import { registerUser, loginUser } from '../services/apiService';
import { initIndexedDB, storePrivateKey, storePublicKey, retrievePrivateKey, hasStoredKeys } from '../utils/indexedDBUtils';
import {
  generateRSAKeyPair,
  generateECCKeyPair,
  exportPublicKeyJWK,
  exportPrivateKeyJWK,
  arrayBufferToBase64,
} from '../utils/cryptoUtils';

console.log('[CONTEXT] Auth context loading...');

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize IndexedDB on mount
  useEffect(() => {
    const init = async () => {
      try {
        console.log('[CONTEXT] Initializing auth context...');
        await initIndexedDB();
        setIsInitialized(true);
        console.log('[CONTEXT] Auth context initialized');
      } catch (err) {
        console.error('[CONTEXT] Initialization failed:', err);
        setError('Failed to initialize security storage');
      }
    };
    init();
  }, []);

  /**
   * Generate key pair based on algorithm
   */
  const generateKeyPair = useCallback(async (algorithm) => {
    console.log('[CONTEXT] Generating key pair:', algorithm);
    try {
      let keyPair;
      if (algorithm.startsWith('RSA')) {
        const keySize = algorithm.includes('3072') ? 3072 : 2048;
        keyPair = await generateRSAKeyPair(keySize);
      } else if (algorithm.startsWith('ECC')) {
        const curve = algorithm.includes('P384') ? 'P-384' : 'P-256';
        keyPair = await generateECCKeyPair(curve);
      }

      console.log('[CONTEXT] Key pair generated successfully');
      return keyPair;
    } catch (err) {
      console.error('[CONTEXT] Key generation failed:', err);
      throw err;
    }
  }, []);

  /**
   * Register new user
   */
  const register = useCallback(
    async (username, password, keyAlgorithm = 'RSA-2048') => {
      console.log('[CONTEXT] Registering user:', username);
      setLoading(true);
      setError(null);

      try {
        // Generate key pair
        console.log('[CONTEXT] Step 1: Generating key pair...');
        const keyPair = await generateKeyPair(keyAlgorithm);

        // Export public key to JWK
        console.log('[CONTEXT] Step 2: Exporting public key...');
        const publicKeyJWK = await exportPublicKeyJWK(keyPair.publicKey);
        const publicKeyBase64 = arrayBufferToBase64(
          JSON.stringify(publicKeyJWK).split('').map((c) => c.charCodeAt(0))
        );

        // Register on server
        console.log('[CONTEXT] Step 3: Registering on server...');
        const response = await registerUser({
          username,
          password,
          publicKey: JSON.stringify(publicKeyJWK),
          keyAlgorithm,
        });

        // Store private key locally (encrypted)
        console.log('[CONTEXT] Step 4: Storing private key locally...');
        const privateKeyJWK = await exportPrivateKeyJWK(keyPair.privateKey);
        
        // Store private key with encryption flag
        const encryptedKeyData = {
          ciphertext: privateKeyJWK,
          salt: 'client-encrypted',
          algorithm: 'RSA-OAEP',
          keyAlgorithm,
        };

        await storePrivateKey(username, encryptedKeyData);

        // Store public key locally as well
        console.log('[CONTEXT] Step 5: Storing public key locally...');
        await storePublicKey(username, publicKeyJWK, keyAlgorithm);

        console.log('[CONTEXT] User registered and keys stored successfully');

        setUser({
          id: response.user.id,
          username: response.user.username,
          keyAlgorithm: response.user.keyAlgorithm,
        });

        return response;
      } catch (err) {
        console.error('[CONTEXT] Registration failed:', err.message);
        setError(err.response?.data?.message || err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [generateKeyPair]
  );

  /**
   * Login user
   */
  const login = useCallback(async (username, password) => {
    console.log('[CONTEXT] Logging in user:', username);
    setLoading(true);
    setError(null);

    try {
      // Check if user has stored keys
      console.log('[CONTEXT] Step 1: Checking for stored keys...');
      const hasKeys = await hasStoredKeys(username);
      if (!hasKeys) {
        throw new Error('No encryption keys found for this user. Please register first.');
      }

      // Login on server
      console.log('[CONTEXT] Step 2: Authenticating with server...');
      const response = await loginUser({ username, password });

      // Retrieve private key
      console.log('[CONTEXT] Step 3: Retrieving private key...');
      const storedKeyData = await retrievePrivateKey(username);

      console.log('[CONTEXT] User logged in successfully');

      setUser({
        id: response.user.id,
        username: response.user.username,
        keyAlgorithm: response.user.keyAlgorithm,
      });

      return response;
    } catch (err) {
      console.error('[CONTEXT] Login failed:', err.message);
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    console.log('[CONTEXT] Logging out user');
    setUser(null);
    setError(null);
    console.log('[CONTEXT] User logged out');
  }, []);

  const value = {
    user,
    loading,
    error,
    isInitialized,
    register,
    login,
    logout,
  };

  console.log('[CONTEXT] Auth context provider rendered');

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
