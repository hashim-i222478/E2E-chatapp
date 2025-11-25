/**
 * IndexedDB utilities for secure client-side key storage
 * Private keys are encrypted before storing in IndexedDB
 */

console.log('[INDEXEDDB] IndexedDB utilities loading...');

const DB_NAME = 'SecureMessagingDB';
const DB_VERSION = 1;
const KEY_STORE = 'cryptoKeys';

let db = null;

/**
 * Initialize IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
export async function initIndexedDB() {
  console.log('[INDEXEDDB] Initializing IndexedDB...');
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('[INDEXEDDB] Error opening database:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      db = request.result;
      console.log('[INDEXEDDB] Database opened successfully');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      console.log('[INDEXEDDB] Upgrading database...');
      const database = event.target.result;

      // Create object store for crypto keys
      if (!database.objectStoreNames.contains(KEY_STORE)) {
        const keyStore = database.createObjectStore(KEY_STORE, { keyPath: 'id' });
        keyStore.createIndex('username', 'username', { unique: false });
        console.log('[INDEXEDDB] Key store created');
      }
    };
  });
}

/**
 * Store encrypted private key in IndexedDB
 * @param {string} username
 * @param {Object} encryptedKeyData - { ciphertext (JWK object), salt, algorithm, keyAlgorithm }
 * @returns {Promise<void>}
 */
export async function storePrivateKey(username, encryptedKeyData) {
  console.log('[INDEXEDDB] Storing encrypted private key for:', username);
  console.log('[INDEXEDDB] Private key data type:', typeof encryptedKeyData.ciphertext);
  console.log('[INDEXEDDB] Private key is JWK object:', typeof encryptedKeyData.ciphertext === 'object');

  return new Promise((resolve, reject) => {
    if (!db) {
      console.error('[INDEXEDDB] Database not initialized');
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([KEY_STORE], 'readwrite');
    const keyStore = transaction.objectStore(KEY_STORE);

    const keyData = {
      id: `${username}-privateKey`,
      username,
      type: 'privateKey',
      encryptedData: encryptedKeyData.ciphertext,
      salt: encryptedKeyData.salt,
      algorithm: encryptedKeyData.algorithm,
      keyAlgorithm: encryptedKeyData.keyAlgorithm,
      createdAt: new Date(),
    };

    console.log('[INDEXEDDB] Storing key data object with encryptedData type:', typeof keyData.encryptedData);

    const request = keyStore.put(keyData);

    request.onerror = () => {
      console.error('[INDEXEDDB] Error storing key:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      console.log('[INDEXEDDB] Private key stored successfully for:', username);
      resolve();
    };
  });
}

/**
 * Retrieve encrypted private key from IndexedDB
 * @param {string} username
 * @returns {Promise<Object>}
 */
export async function retrievePrivateKey(username) {
  console.log('[INDEXEDDB] Retrieving encrypted private key for:', username);

  return new Promise((resolve, reject) => {
    if (!db) {
      console.error('[INDEXEDDB] Database not initialized');
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([KEY_STORE], 'readonly');
    const keyStore = transaction.objectStore(KEY_STORE);
    const request = keyStore.get(`${username}-privateKey`);

    request.onerror = () => {
      console.error('[INDEXEDDB] Error retrieving key:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      if (request.result) {
        console.log('[INDEXEDDB] Private key retrieved successfully for:', username);
        console.log('[INDEXEDDB] Key data:', {
          type: request.result.type,
          keyAlgorithm: request.result.keyAlgorithm,
          createdAt: request.result.createdAt,
          encryptedData: request.result.encryptedData ? 'Present' : 'Missing',
        });
        resolve(request.result);
      } else {
        console.log('[INDEXEDDB] No private key found for:', username);
        console.log('[INDEXEDDB] Available keys in database - checking all entries...');
        const allRequest = keyStore.getAll();
        allRequest.onsuccess = () => {
          console.log('[INDEXEDDB] All stored entries:', allRequest.result.map(item => ({ id: item.id, type: item.type })));
        };
        resolve(null);
      }
    };
  });
}

/**
 * Store public key in IndexedDB (unencrypted, as it's public)
 * @param {string} username
 * @param {Object} publicKeyJWK
 * @param {string} keyAlgorithm
 * @returns {Promise<void>}
 */
export async function storePublicKey(username, publicKeyJWK, keyAlgorithm) {
  console.log('[INDEXEDDB] Storing public key for:', username);

  return new Promise((resolve, reject) => {
    if (!db) {
      console.error('[INDEXEDDB] Database not initialized');
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([KEY_STORE], 'readwrite');
    const keyStore = transaction.objectStore(KEY_STORE);

    const keyData = {
      id: `${username}-publicKey`,
      username,
      type: 'publicKey',
      keyData: publicKeyJWK,
      keyAlgorithm,
      createdAt: new Date(),
    };

    const request = keyStore.put(keyData);

    request.onerror = () => {
      console.error('[INDEXEDDB] Error storing public key:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      console.log('[INDEXEDDB] Public key stored successfully for:', username);
      resolve();
    };
  });
}

/**
 * Retrieve public key from IndexedDB
 * @param {string} username
 * @returns {Promise<Object>}
 */
export async function retrievePublicKey(username) {
  console.log('[INDEXEDDB] Retrieving public key for:', username);

  return new Promise((resolve, reject) => {
    if (!db) {
      console.error('[INDEXEDDB] Database not initialized');
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([KEY_STORE], 'readonly');
    const keyStore = transaction.objectStore(KEY_STORE);
    const request = keyStore.get(`${username}-publicKey`);

    request.onerror = () => {
      console.error('[INDEXEDDB] Error retrieving public key:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      if (request.result) {
        console.log('[INDEXEDDB] Public key retrieved successfully for:', username);
        resolve(request.result);
      } else {
        console.log('[INDEXEDDB] No public key found for:', username);
        resolve(null);
      }
    };
  });
}

/**
 * Delete keys for a user from IndexedDB
 * @param {string} username
 * @returns {Promise<void>}
 */
export async function deleteUserKeys(username) {
  console.log('[INDEXEDDB] Deleting keys for:', username);

  return new Promise((resolve, reject) => {
    if (!db) {
      console.error('[INDEXEDDB] Database not initialized');
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([KEY_STORE], 'readwrite');
    const keyStore = transaction.objectStore(KEY_STORE);

    const deletePrivate = keyStore.delete(`${username}-privateKey`);
    const deletePublic = keyStore.delete(`${username}-publicKey`);

    transaction.onerror = () => {
      console.error('[INDEXEDDB] Error deleting keys:', transaction.error);
      reject(transaction.error);
    };

    transaction.oncomplete = () => {
      console.log('[INDEXEDDB] Keys deleted successfully for:', username);
      resolve();
    };
  });
}

/**
 * Check if user has stored keys
 * @param {string} username
 * @returns {Promise<boolean>}
 */
export async function hasStoredKeys(username) {
  console.log('[INDEXEDDB] Checking for stored keys for:', username);

  try {
    const keyData = await retrievePrivateKey(username);
    const hasKeys = !!keyData;
    console.log('[INDEXEDDB] Keys found:', hasKeys);
    return hasKeys;
  } catch (error) {
    console.error('[INDEXEDDB] Error checking keys:', error);
    return false;
  }
}

console.log('[INDEXEDDB] IndexedDB utilities loaded');
