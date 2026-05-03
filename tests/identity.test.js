import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert';

/**
 * Unit tests for IdentityClient
 */

// Mock axios
const mockPost = mock.fn();
const mockGet = mock.fn();
const mockDelete = mock.fn();

describe('IdentityClient', () => {
  let client;
  
  beforeEach(() => {
    mockPost.mock.resetCalls();
    mockGet.mock.resetCalls();
    mockDelete.mock.resetCalls();
  });
  
  describe('constructor', () => {
    it('should throw error if apiKey is missing', () => {
      assert.throws(
        () => new (await import('../src/index.js')).IdentityClient({
          endpoint: 'https://api.example.com'
        }),
        /apiKey and endpoint are required/
      );
    });
    
    it('should throw error if endpoint is missing', () => {
      assert.throws(
        () => new (await import('../src/index.js')).IdentityClient({
          apiKey: 'test-key'
        }),
        /apiKey and endpoint are required/
      );
    });
    
    it('should create client with valid config', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      assert.strictEqual(client.apiKey, 'test-key');
      assert.strictEqual(client.endpoint, 'https://api.example.com');
    });
  });
  
  describe('verify', () => {
    it('should throw error if userId is missing', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      
      await assert.rejects(
        () => client.verify({ token: 'test-token' }),
        /userId and token are required/
      );
    });
    
    it('should throw error if token is missing', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      
      await assert.rejects(
        () => client.verify({ userId: 'user-123' }),
        /userId and token are required/
      );
    });
  });
  
  describe('createSession', () => {
    it('should throw error if userId is missing', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      
      await assert.rejects(
        () => client.createSession({ email: 'test@example.com' }),
        /userId and email are required/
      );
    });
    
    it('should throw error if email is missing', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      
      await assert.rejects(
        () => client.createSession({ userId: 'user-123' }),
        /userId and email are required/
      );
    });
  });
  
  describe('refreshSession', () => {
    it('should throw error if sessionId is missing', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      
      await assert.rejects(
        () => client.refreshSession(),
        /sessionId is required/
      );
    });
  });
  
  describe('invalidateSession', () => {
    it('should throw error if sessionId is missing', async () => {
      const { IdentityClient } = await import('../src/index.js');
      const client = new IdentityClient({
        apiKey: 'test-key',
        endpoint: 'https://api.example.com'
      });
      
      await assert.rejects(
        () => client.invalidateSession(),
        /sessionId is required/
      );
    });
  });
});
