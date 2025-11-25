/**
 * Debug utility to check IndexedDB contents
 */

export async function debugIndexedDB() {
  console.log('[DEBUG] ===== IndexedDB Debug Report =====');
  
  const databases = await indexedDB.databases();
  console.log('[DEBUG] Available databases:', databases);
  
  return new Promise((resolve) => {
    const request = indexedDB.open('SecureMessagingDB', 1);
    
    request.onsuccess = () => {
      const db = request.result;
      console.log('[DEBUG] Connected to SecureMessagingDB');
      console.log('[DEBUG] Object stores:', Array.from(db.objectStoreNames));
      
      const transaction = db.transaction(['cryptoKeys'], 'readonly');
      const keyStore = transaction.objectStore('cryptoKeys');
      const getAllRequest = keyStore.getAll();
      
      getAllRequest.onsuccess = () => {
        const allKeys = getAllRequest.result;
        console.log('[DEBUG] Total keys stored:', allKeys.length);
        allKeys.forEach((key, index) => {
          console.log(`[DEBUG] Key ${index}:`, {
            id: key.id,
            username: key.username,
            type: key.type,
            keyAlgorithm: key.keyAlgorithm,
            createdAt: key.createdAt,
            hasEncryptedData: !!key.encryptedData,
            encryptedDataType: typeof key.encryptedData,
            hasKeyData: !!key.keyData,
            keyDataType: typeof key.keyData,
          });
        });
        resolve(allKeys);
      };
      
      getAllRequest.onerror = () => {
        console.error('[DEBUG] Error reading keys:', getAllRequest.error);
        resolve([]);
      };
    };
    
    request.onerror = () => {
      console.error('[DEBUG] Error opening database:', request.error);
      resolve([]);
    };
  });
}

// Make it globally available for console access
if (typeof window !== 'undefined') {
  window.debugIndexedDB = debugIndexedDB;
}
