/**
 * Example: Basic Authentication Flow
 */

import { IdentityClient } from '../src/index.js';

// Initialize the client
const client = new IdentityClient({
  apiKey: process.env.API_KEY || 'demo-key',
  endpoint: process.env.API_ENDPOINT || 'https://api.example.com'
});

async function main() {
  console.log('Starting authentication flow...');
  
  // Step 1: Create a new session for a user
  const session = await client.createSession({
    userId: 'user-001',
    email: 'user@example.com',
    metadata: {
      plan: 'premium',
      created_via: 'web'
    }
  });
  
  console.log('Session created:', session);
  
  // Step 2: Verify the user's identity
  const verification = await client.verify({
    userId: session.userId,
    token: session.token,
    sessionId: session.sessionId
  });
  
  console.log('Verification result:', verification);
  
  // Step 3: Check session status
  const currentSession = await client.getSession(session.sessionId);
  console.log('Current session:', currentSession);
  
  // Step 4: Refresh session if needed
  const refreshed = await client.refreshSession(session.sessionId);
  console.log('Refreshed session:', refreshed);
  
  // Step 5: Cleanup - invalidate session when done
  const invalidated = await client.invalidateSession(session.sessionId);
  console.log('Session invalidated:', invalidated);
}

main().catch(console.error);
