/**
 * Cryptographic utilities for key generation and management
 * Uses Web Crypto API (SubtleCrypto) - Browser-native, no external libraries
 */

console.log('[CRYPTO] Crypto utilities loading...');

// Key Generation Functions using Web Crypto API

/**
 * Generate RSA key pair
 * @param {number} keySize - 2048 or 3072
 * @returns {Promise<CryptoKeyPair>}
 */
export async function generateRSAKeyPair(keySize = 2048) {
  console.log(`[CRYPTO] Generating RSA-${keySize} key pair...`);
  try {
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: 'RSA-OAEP',
        modulusLength: keySize,
        publicExponent: new Uint8Array([1, 0, 1]), // 65537
        hash: 'SHA-256',
      },
      true, // extractable
      ['encrypt', 'decrypt']
    );
    console.log(`[CRYPTO] RSA-${keySize} key pair generated successfully`);
    return keyPair;
  } catch (error) {
    console.error('[CRYPTO] RSA key generation failed:', error);
    throw error;
  }
}

/**
 * Generate ECC key pair
 * @param {string} curve - 'P-256' or 'P-384'
 * @returns {Promise<CryptoKeyPair>}
 */
export async function generateECCKeyPair(curve = 'P-256') {
  console.log(`[CRYPTO] Generating ECC-${curve} key pair...`);
  try {
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: 'ECDH',
        namedCurve: curve,
      },
      true, // extractable
      ['deriveKey', 'deriveBits']
    );
    console.log(`[CRYPTO] ECC-${curve} key pair generated successfully`);
    return keyPair;
  } catch (error) {
    console.error('[CRYPTO] ECC key generation failed:', error);
    throw error;
  }
}

// Key Export/Import Functions

/**
 * Export public key to JWK format (for server transmission)
 * @param {CryptoKey} publicKey
 * @returns {Promise<Object>}
 */
export async function exportPublicKeyJWK(publicKey) {
  console.log('[CRYPTO] Exporting public key to JWK format...');
  try {
    const jwk = await window.crypto.subtle.exportKey('jwk', publicKey);
    console.log('[CRYPTO] Public key exported successfully');
    
    // Sanitize JWK: remove metadata fields that cause import issues
    // For RSA keys: ext must be false (not extractable after import)
    const sanitized = {
      kty: jwk.kty,
      ext: false,  // Changed from true - RSA keys should not be extractable
      // RSA key fields
      ...(jwk.n && { n: jwk.n }),
      ...(jwk.e && { e: jwk.e }),
      // ECC key fields
      ...(jwk.crv && { crv: jwk.crv }),
      ...(jwk.x && { x: jwk.x }),
      ...(jwk.y && { y: jwk.y }),
    };
    
    console.log('[CRYPTO] Public key sanitized - ext set to false');
    return sanitized;
  } catch (error) {
    console.error('[CRYPTO] Public key export failed:', error);
    throw error;
  }
}

/**
 * Export private key to JWK format (for local storage only)
 * @param {CryptoKey} privateKey
 * @returns {Promise<Object>}
 */
export async function exportPrivateKeyJWK(privateKey) {
  console.log('[CRYPTO] Exporting private key to JWK format...');
  try {
    const jwk = await window.crypto.subtle.exportKey('jwk', privateKey);
    console.log('[CRYPTO] Private key exported successfully');
    
    // Sanitize JWK: remove metadata fields that cause import issues
    // For RSA keys: ext must be false (not extractable after import)
    const sanitized = {
      kty: jwk.kty,
      ext: false,  // Changed from true - RSA keys should not be extractable
      // RSA key fields
      ...(jwk.n && { n: jwk.n }),
      ...(jwk.e && { e: jwk.e }),
      ...(jwk.d && { d: jwk.d }),
      ...(jwk.p && { p: jwk.p }),
      ...(jwk.q && { q: jwk.q }),
      ...(jwk.dp && { dp: jwk.dp }),
      ...(jwk.dq && { dq: jwk.dq }),
      ...(jwk.qi && { qi: jwk.qi }),
      // ECC key fields
      ...(jwk.crv && { crv: jwk.crv }),
      ...(jwk.x && { x: jwk.x }),
      ...(jwk.y && { y: jwk.y }),
      ...(jwk.d && { d: jwk.d }),
    };
    
    console.log('[CRYPTO] Private key sanitized - ext set to false');
    return sanitized;
  } catch (error) {
    console.error('[CRYPTO] Private key export failed:', error);
    throw error;
  }
}

/**
 * Import public key from JWK format
 * @param {Object} jwk - JWK format key
 * @param {string} algorithm - 'RSA-OAEP' or 'ECDH'
 * @returns {Promise<CryptoKey>}
 */
export async function importPublicKeyJWK(jwk, algorithm = 'RSA-OAEP') {
  console.log('[CRYPTO] Importing public key from JWK format...');
  console.log('[CRYPTO] JWK kty:', jwk.kty, 'has d:', !!jwk.d);
  
  try {
    let importAlgorithm;
    let keyUsages;
    
    if (algorithm === 'RSA-OAEP') {
      importAlgorithm = {
        name: 'RSA-OAEP',
        hash: 'SHA-256',
      };
      keyUsages = ['encrypt']; // Public RSA keys for RSA-OAEP are only for encryption
    } else if (algorithm === 'ECDH') {
      importAlgorithm = {
        name: 'ECDH',
        namedCurve: jwk.crv,
      };
      keyUsages = ['deriveKey', 'deriveBits'];
    }

    console.log('[CRYPTO] Using importAlgorithm:', importAlgorithm);
    console.log('[CRYPTO] Using key usages:', keyUsages);
    
    const publicKey = await window.crypto.subtle.importKey(
      'jwk',
      jwk,
      importAlgorithm,
      false,  // not extractable after import (security best practice)
      keyUsages
    );
    console.log('[CRYPTO] Public key imported successfully');
    return publicKey;
  } catch (error) {
    console.error('[CRYPTO] Public key import failed:', error);
    console.error('[CRYPTO] JWK content:', jwk);
    throw error;
  }
}

/**
 * Import private key from JWK format
 * @param {Object} jwk - JWK format key
 * @param {string} algorithm - 'RSA-OAEP' or 'ECDH'
 * @returns {Promise<CryptoKey>}
 */
export async function importPrivateKeyJWK(jwk, algorithm = 'RSA-OAEP') {
  console.log('[CRYPTO] Importing private key from JWK format...');
  console.log('[CRYPTO] JWK kty:', jwk.kty, 'has d:', !!jwk.d);
  
  try {
    let importAlgorithm;
    let keyUsages;
    
    if (algorithm === 'RSA-OAEP') {
      importAlgorithm = {
        name: 'RSA-OAEP',
        hash: 'SHA-256',
      };
      keyUsages = ['decrypt']; // Private RSA keys for RSA-OAEP are only for decryption
    } else if (algorithm === 'ECDH') {
      importAlgorithm = {
        name: 'ECDH',
        namedCurve: jwk.crv,
      };
      keyUsages = ['deriveKey', 'deriveBits'];
    }

    console.log('[CRYPTO] Using importAlgorithm:', importAlgorithm);
    console.log('[CRYPTO] Using key usages:', keyUsages);
    
    const privateKey = await window.crypto.subtle.importKey(
      'jwk',
      jwk,
      importAlgorithm,
      false,  // not extractable after import (security best practice)
      keyUsages
    );
    console.log('[CRYPTO] Private key imported successfully');
    return privateKey;
  } catch (error) {
    console.error('[CRYPTO] Private key import failed:', error);
    console.error('[CRYPTO] JWK content:', jwk);
    throw error;
  }
}

// Encryption/Decryption Functions

/**
 * Encrypt data using RSA public key
 * @param {CryptoKey} publicKey
 * @param {string} plaintext
 * @returns {Promise<Uint8Array>}
 */
export async function encryptWithRSA(publicKey, plaintext) {
  console.log('[CRYPTO] Encrypting data with RSA...');
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(plaintext);
    const encrypted = await window.crypto.subtle.encrypt(
      'RSA-OAEP',
      publicKey,
      data
    );
    console.log('[CRYPTO] RSA encryption successful');
    return encrypted;
  } catch (error) {
    console.error('[CRYPTO] RSA encryption failed:', error);
    throw error;
  }
}

/**
 * Decrypt data using RSA private key
 * @param {CryptoKey} privateKey
 * @param {Uint8Array} ciphertext
 * @returns {Promise<string>}
 */
export async function decryptWithRSA(privateKey, ciphertext) {
  console.log('[CRYPTO] Decrypting data with RSA...');
  try {
    const decrypted = await window.crypto.subtle.decrypt(
      'RSA-OAEP',
      privateKey,
      ciphertext
    );
    const decoder = new TextDecoder();
    const plaintext = decoder.decode(decrypted);
    console.log('[CRYPTO] RSA decryption successful');
    return plaintext;
  } catch (error) {
    console.error('[CRYPTO] RSA decryption failed:', error);
    throw error;
  }
}

/**
 * Encrypt data using AES-GCM (symmetric encryption)
 * @param {CryptoKey} key - AES key
 * @param {string} plaintext
 * @param {Uint8Array} iv - Initialization vector (optional, generates if not provided)
 * @returns {Promise<Object>} { ciphertext, iv, tag }
 */
export async function encryptWithAESGCM(key, plaintext, iv = null) {
  console.log('[CRYPTO] Encrypting data with AES-GCM...');
  try {
    // Generate random IV if not provided (must be 12 bytes for GCM)
    if (!iv) {
      iv = window.crypto.getRandomValues(new Uint8Array(12));
      console.log('[CRYPTO] Generated random IV');
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(plaintext);

    const encrypted = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      data
    );

    console.log('[CRYPTO] AES-GCM encryption successful');
    return {
      ciphertext: encrypted,
      iv: iv,
      algorithm: 'AES-GCM',
    };
  } catch (error) {
    console.error('[CRYPTO] AES-GCM encryption failed:', error);
    throw error;
  }
}

/**
 * Decrypt data using AES-GCM
 * @param {CryptoKey} key - AES key
 * @param {Uint8Array} ciphertext
 * @param {Uint8Array} iv - Initialization vector
 * @returns {Promise<string>}
 */
export async function decryptWithAESGCM(key, ciphertext, iv) {
  console.log('[CRYPTO] Decrypting data with AES-GCM...');
  try {
    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    const plaintext = decoder.decode(decrypted);
    console.log('[CRYPTO] AES-GCM decryption successful');
    return plaintext;
  } catch (error) {
    console.error('[CRYPTO] AES-GCM decryption failed:', error);
    throw error;
  }
}

/**
 * Generate AES key for symmetric encryption
 * @param {number} keyLength - 128, 192, or 256 bits
 * @returns {Promise<CryptoKey>}
 */
export async function generateAESKey(keyLength = 256) {
  console.log(`[CRYPTO] Generating AES-${keyLength} key...`);
  try {
    const key = await window.crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: keyLength,
      },
      true,
      ['encrypt', 'decrypt']
    );
    console.log(`[CRYPTO] AES-${keyLength} key generated successfully`);
    return key;
  } catch (error) {
    console.error('[CRYPTO] AES key generation failed:', error);
    throw error;
  }
}

// Utility Functions

/**
 * Convert ArrayBuffer to Base64 string
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
export function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convert Base64 string to ArrayBuffer
 * @param {string} base64
 * @returns {ArrayBuffer}
 */
export function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generate random bytes
 * @param {number} length
 * @returns {Uint8Array}
 */
export function generateRandomBytes(length) {
  console.log(`[CRYPTO] Generating ${length} random bytes...`);
  return window.crypto.getRandomValues(new Uint8Array(length));
}

console.log('[CRYPTO] Crypto utilities loaded');
