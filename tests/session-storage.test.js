import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert';
import { SessionStorage } from '../src/index.js';

describe('SessionStorage', () => {
  describe('constructor', () => {
    it('should create storage with adapter', () => {
      const adapter = {
        setItem: mock.fn(),
        getItem: mock.fn(),
        removeItem: mock.fn()
      };
      const storage = new SessionStorage(adapter);
      assert.strictEqual(storage.adapter, adapter);
    });
  });
  
  describe('save', () => {
    it('should save session data to adapter', async () => {
      const setItemMock = mock.fn();
      const adapter = { setItem: setItemMock };
      const storage = new SessionStorage(adapter);
      
      await storage.save('session-123', { token: 'abc', userId: 'user-1' });
      
      assert.strictEqual(setItemMock.mock.calls.length, 1);
      assert.strictEqual(setItemMock.mock.calls[0].arguments[0], 'session:session-123');
    });
  });
  
  describe('get', () => {
    it('should retrieve session data from adapter', async () => {
      const getItemMock = mock.fn(() => JSON.stringify({ token: 'abc' }));
      const adapter = { getItem: getItemMock };
      const storage = new SessionStorage(adapter);
      
      const result = await storage.get('session-123');
      
      assert.deepStrictEqual(result, { token: 'abc' });
      assert.strictEqual(getItemMock.mock.calls.length, 1);
    });
    
    it('should return null for missing session', async () => {
      const getItemMock = mock.fn(() => null);
      const adapter = { getItem: getItemMock };
      const storage = new SessionStorage(adapter);
      
      const result = await storage.get('session-456');
      
      assert.strictEqual(result, null);
    });
  });
  
  describe('remove', () => {
    it('should remove session from adapter', async () => {
      const removeItemMock = mock.fn();
      const adapter = { removeItem: removeItemMock };
      const storage = new SessionStorage(adapter);
      
      await storage.remove('session-789');
      
      assert.strictEqual(removeItemMock.mock.calls.length, 1);
      assert.strictEqual(removeItemMock.mock.calls[0].arguments[0], 'session:session-789');
    });
  });
});
