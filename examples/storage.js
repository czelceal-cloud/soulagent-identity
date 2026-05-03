/**
 * Example: Session Storage Integration
 */

import { IdentityClient, SessionStorage } from '../src/index.js';

// Custom storage adapter for browser environment
class LocalStorageAdapter {
  setItem(key, value) {
    localStorage.setItem(key, value);
  }
  
  getItem(key) {
    return localStorage.getItem(key);
  }
  
  removeItem(key) {
    localStorage.removeItem(key);
  }
}

// Custom storage adapter for Node.js environment  
class MemoryStorageAdapter {
  constructor() {
    this.store = new Map();
  }
  
  setItem(key, value) {
    this.store.set(key, value);
  }
  
  getItem(key) {
    return this.store.get(key) || null;
  }
  
  removeItem(key) {
    this.store.delete(key);
  }
}

async function storageDemo() {
  // Choose adapter based on environment
  const adapter = typeof localStorage !== 'undefined' 
    ? new LocalStorageAdapter()
    : new MemoryStorageAdapter();
  
  const sessionStore = new SessionStorage(adapter);
  const client = new IdentityClient({
    apiKey: 'demo-key',
    endpoint: 'https://api.example.com'
  });
  
  // Create session
  const session = await client.createSession({
    userId: 'user-456',
    email: 'demo@example.com'
  });
  
  // Save to storage
  await sessionStore.save(session.sessionId, {
    token: session.token,
    refreshToken: session.refreshToken,
    expiresAt: session.expiresAt
  });
  
  console.log('Session saved to storage');
  
  // Retrieve from storage
  const stored = await sessionStore.get(session.sessionId);
  console.log('Retrieved session:', stored);
  
  // Cleanup
  await sessionStore.remove(session.sessionId);
  console.log('Session removed from storage');
}

storageDemo().catch(console.error);
