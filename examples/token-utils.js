/**
 * Example: Token Management Utilities
 */

import { IdentityClient, TokenUtils } from '../src/index.js';

async function tokenDemo() {
  // Example JWT token (structure demonstration)
  const sampleToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMyIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxOTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  
  // Parse token without verification
  const payload = TokenUtils.parseToken(sampleToken);
  console.log('Token payload:', payload);
  
  // Check if token is expired
  const isExpired = TokenUtils.isExpired(sampleToken);
  console.log('Is token expired:', isExpired);
  
  // Get expiration date
  const expiration = TokenUtils.getExpiration(sampleToken);
  console.log('Token expires at:', expiration);
  
  // Create client and verify
  const client = new IdentityClient({
    apiKey: 'demo-key',
    endpoint: 'https://api.example.com'
  });
  
  // Handle different verification scenarios
  const result = await client.verify({
    userId: 'user-123',
    token: sampleToken
  });
  
  if (result.error) {
    console.error('Verification failed:', result.message);
  } else {
    console.log('Verification successful:', result);
  }
}

tokenDemo().catch(console.error);
