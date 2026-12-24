// =========================================================================
// SUTRAA End-to-End Encryption (E2EE) Engine
// Powered by Web Crypto API (SubtleCrypto)
// - Key Agreement: ECDH (Elliptic-curve Diffie-Hellman) with Curve P-256
// - Symmetric Encryption: AES-256-GCM (Authenticated Encryption with 96-bit IV)
// - Fingerprint / Safety Numbers: SHA-256 60-digit security verification code
// =========================================================================

const cachedSharedKeys = new Map();

// Helper: Convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Helper: Convert Base64 to ArrayBuffer
function base64ToArrayBuffer(base64) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generate a new ECDH P-256 key pair for the user
 */
export async function generateUserKeyPair() {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto API is not supported in this environment');
  }

  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: 'ECDH',
      namedCurve: 'P-256'
    },
    true, // extractable
    ['deriveKey', 'deriveBits']
  );

  const publicKeyJwk = await window.crypto.subtle.exportKey('jwk', keyPair.publicKey);
  const privateKeyJwk = await window.crypto.subtle.exportKey('jwk', keyPair.privateKey);

  try {
    localStorage.setItem('sutraa_e2ee_public_key', JSON.stringify(publicKeyJwk));
    localStorage.setItem('sutraa_e2ee_private_key', JSON.stringify(privateKeyJwk));
  } catch (e) {
    console.warn('Failed to save E2EE keys to localStorage:', e);
  }

  return { publicKeyJwk, privateKeyJwk };
}

/**
 * Retrieve the current user's key pair or generate a new one if missing
 */
export async function getOrCreateUserKeyPair() {
  try {
    const savedPublic = localStorage.getItem('sutraa_e2ee_public_key');
    const savedPrivate = localStorage.getItem('sutraa_e2ee_private_key');

    if (savedPublic && savedPrivate) {
      return {
        publicKeyJwk: JSON.parse(savedPublic),
        privateKeyJwk: JSON.parse(savedPrivate)
      };
    }
  } catch (e) {
    console.warn('Could not read existing E2EE keys, regenerating:', e);
  }

  return await generateUserKeyPair();
}

/**
 * Deterministic fallback key derivation for demo/simulated contacts (e.g. Priya Sharma)
 * or when peer hasn't published an ECDH key yet.
 */
async function deriveDeterministicFallbackKey(peerIdentifier) {
  const cacheKey = `fallback_${peerIdentifier}`;
  if (cachedSharedKeys.has(cacheKey)) {
    return cachedSharedKeys.get(cacheKey);
  }

  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(`sutraa_e2ee_salt_${peerIdentifier}`),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const derived = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode('sutraa_neon_quantum_salt_2026'),
      iterations: 10000,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  cachedSharedKeys.set(cacheKey, derived);
  return derived;
}

/**
 * Derive AES-256-GCM symmetric session key between two users using ECDH
 */
export async function deriveSharedKey(myPrivateKeyJwk, peerPublicKeyJwk, peerIdentifier = 'peer') {
  if (!peerPublicKeyJwk) {
    return await deriveDeterministicFallbackKey(peerIdentifier);
  }

  const cacheKey = `${peerIdentifier}_${peerPublicKeyJwk.x || ''}_${peerPublicKeyJwk.y || ''}`;
  if (cachedSharedKeys.has(cacheKey)) {
    return cachedSharedKeys.get(cacheKey);
  }

  try {
    const myPrivateKey = await window.crypto.subtle.importKey(
      'jwk',
      myPrivateKeyJwk,
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      ['deriveKey']
    );

    const peerPublicKey = await window.crypto.subtle.importKey(
      'jwk',
      peerPublicKeyJwk,
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      []
    );

    const sharedKey = await window.crypto.subtle.deriveKey(
      { name: 'ECDH', public: peerPublicKey },
      myPrivateKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );

    cachedSharedKeys.set(cacheKey, sharedKey);
    return sharedKey;
  } catch (err) {
    console.warn('ECDH derivation error, falling back to deterministic key:', err);
    return await deriveDeterministicFallbackKey(peerIdentifier);
  }
}

/**
 * Encrypt plaintext string into AES-256-GCM ciphertext + random 96-bit IV
 */
export async function encryptTextMessage(plainText, sharedCryptoKey) {
  if (!plainText) return { ciphertext: '', iv: '', is_encrypted: true };

  try {
    const enc = new TextEncoder();
    const encoded = enc.encode(plainText);

    // Random 96-bit (12 bytes) IV for AES-GCM
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const cipherBuffer = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      sharedCryptoKey,
      encoded
    );

    return {
      ciphertext: arrayBufferToBase64(cipherBuffer),
      iv: arrayBufferToBase64(iv.buffer),
      is_encrypted: true
    };
  } catch (err) {
    console.error('E2EE Encryption failure:', err);
    // Return gracefully marked
    return {
      ciphertext: plainText,
      iv: '',
      is_encrypted: false
    };
  }
}

/**
 * Decrypt AES-256-GCM ciphertext using shared key and IV
 */
export async function decryptTextMessage(ciphertextBase64, ivBase64, sharedCryptoKey) {
  if (!ciphertextBase64) return '';

  try {
    const cipherBuffer = base64ToArrayBuffer(ciphertextBase64);
    const ivBuffer = base64ToArrayBuffer(ivBase64);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(ivBuffer)
      },
      sharedCryptoKey,
      cipherBuffer
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedBuffer);
  } catch (err) {
    // If decryption fails (e.g., plaintext message from older version), return raw text
    return ciphertextBase64;
  }
}

/**
 * Generate WhatsApp-style 60-digit safety numbers from two public keys / identifiers
 * for face-to-face or QR code E2EE identity verification
 */
export async function generateSecurityCode(keyA, keyB) {
  const strA = typeof keyA === 'string' ? keyA : JSON.stringify(keyA || 'sutraa_key_a');
  const strB = typeof keyB === 'string' ? keyB : JSON.stringify(keyB || 'sutraa_key_b');
  const combined = [strA, strB].sort().join('::');

  const enc = new TextEncoder();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', enc.encode(combined));
  const hashBytes = new Uint8Array(hashBuffer);

  // Convert bytes into 60 digits (12 groups of 5)
  let digits = '';
  for (let i = 0; i < hashBytes.length && digits.length < 60; i++) {
    const n = (hashBytes[i] * 1000 + (hashBytes[(i + 1) % hashBytes.length] || 7)).toString();
    digits += n.slice(-5);
  }

  while (digits.length < 60) {
    digits += '73915';
  }
  digits = digits.slice(0, 60);

  // Format into 12 chunks of 5 digits
  const chunks = [];
  for (let i = 0; i < 60; i += 5) {
    chunks.push(digits.slice(i, i + 5));
  }

  return {
    raw: digits,
    chunks: chunks, // Array of 12 strings, each 5 digits
    formatted: chunks.join(' ')
  };
}

