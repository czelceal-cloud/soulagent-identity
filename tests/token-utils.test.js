import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TokenUtils } from '../src/index.js';

describe('TokenUtils', () => {
  // Valid JWT structure (not cryptographically valid, just for testing parse)
  const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMyIsImlhdCI6MTcwOTMxMzIwMCwiZXhwIjoxOTE2MjM5MDIyfQ.test';
  
  describe('parseToken', () => {
    it('should return null for null input', () => {
      assert.strictEqual(TokenUtils.parseToken(null), null);
    });
    
    it('should return null for undefined input', () => {
      assert.strictEqual(TokenUtils.parseToken(undefined), null);
    });
    
    it('should return null for non-string input', () => {
      assert.strictEqual(TokenUtils.parseToken(123), null);
    });
    
    it('should return null for token without 3 parts', () => {
      assert.strictEqual(TokenUtils.parseToken('invalid.token'), null);
    });
    
    it('should parse valid JWT structure', () => {
      const payload = TokenUtils.parseToken(validToken);
      assert.deepStrictEqual(payload, {
        sub: 'user-123',
        iat: 1709313200,
        exp: 1916239022
      });
    });
  });
  
  describe('isExpired', () => {
    it('should return true for null token', () => {
      assert.strictEqual(TokenUtils.isExpired(null), true);
    });
    
    it('should return true for expired token', () => {
      // Token with past expiration
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMyIsImV4cCI6MTYwMDAwMDAwMH0.test';
      assert.strictEqual(TokenUtils.isExpired(expiredToken), true);
    });
    
    it('should return true for token without exp claim', () => {
      const noExpToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMywiaWF0IjoxNzA5MzEzMjAwfQ.test';
      assert.strictEqual(TokenUtils.isExpired(noExpToken), true);
    });
  });
  
  describe('getExpiration', () => {
    it('should return null for null token', () => {
      assert.strictEqual(TokenUtils.getExpiration(null), null);
    });
    
    it('should return Date for token with exp', () => {
      const result = TokenUtils.getExpiration(validToken);
      assert.strictEqual(result instanceof Date, true);
      assert.strictEqual(result.getTime(), 1916239022000);
    });
    
    it('should return null for token without exp', () => {
      const noExpToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMywiaWF0IjoxNzA5MzEzMjAwfQ.test';
      assert.strictEqual(TokenUtils.getExpiration(noExpToken), null);
    });
  });
});
