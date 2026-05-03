/**
 * SoulAgent Identity SDK
 * Unified identity verification and session management
 * 
 * @module @soulagent/identity
 * @version 1.0.0
 */

import axios from 'axios';

/**
 * Configuration options for the IdentityClient
 * @typedef {Object} ClientConfig
 * @property {string} apiKey - Authentication API key
 * @property {string} endpoint - API endpoint URL
 * @property {number} [timeout=30000] - Request timeout in milliseconds
 * @property {number} [retryAttempts=3] - Number of retry attempts on failure
 */

/**
 * Verification request options
 * @typedef {Object} VerifyOptions
 * @property {string} userId - User identifier
 * @property {string} token - JWT or session token
 * @property {string} [sessionId] - Optional session ID for re-verification
 */

/**
 * Session creation data
 * @typedef {Object} SessionData
 * @property {string} userId - Unique user identifier
 * @property {string} email - User email address
 * @property {Object} [metadata] - Additional session metadata
 */

/**
 * Core identity verification and session management client
 * 
 * @example
 * const client = new IdentityClient({
 *   apiKey: 'your-api-key',
 *   endpoint: 'https://api.example.com'
 * });
 * 
 * const verified = await client.verify({
 *   userId: 'user-123',
 *   token: 'jwt-token'
 * });
 */
export class IdentityClient {
  /**
   * Creates a new IdentityClient instance
   * @param {ClientConfig} config - Client configuration options
   */
  constructor(config) {
    if (!config.apiKey || !config.endpoint) {
      throw new Error('apiKey and endpoint are required');
    }
    
    this.apiKey = config.apiKey;
    this.endpoint = config.endpoint;
    this.timeout = config.timeout || 30000;
    this.retryAttempts = config.retryAttempts || 3;
    
    this.httpClient = axios.create({
      baseURL: this.endpoint,
      timeout: this.timeout,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'X-SDK-Version': '1.0.0'
      }
    });
  }

  /**
   * Verifies user identity token
   * @param {VerifyOptions} options - Verification options
   * @returns {Promise<Object>} Verification result
   */
  async verify(options) {
    const { userId, token, sessionId } = options;
    
    if (!userId || !token) {
      throw new Error('userId and token are required');
    }

    try {
      const response = await this.executeWithRetry(() =>
        this.httpClient.post('/v1/verify', {
          user_id: userId,
          token: token,
          session_id: sessionId,
          timestamp: Date.now()
        })
      );
      
      return {
        valid: response.data.valid || false,
        userId: response.data.user_id,
        expiresAt: response.data.expires_at,
        metadata: response.data.metadata || {}
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Creates a new authenticated session
   * @param {SessionData} data - Session creation data
   * @returns {Promise<Object>} Created session information
   */
  async createSession(data) {
    const { userId, email, metadata } = data;
    
    if (!userId || !email) {
      throw new Error('userId and email are required');
    }

    try {
      const response = await this.executeWithRetry(() =>
        this.httpClient.post('/v1/sessions', {
          user_id: userId,
          email: email,
          metadata: metadata || {},
          created_at: new Date().toISOString()
        })
      );
      
      return {
        sessionId: response.data.session_id,
        token: response.data.token,
        expiresAt: response.data.expires_at,
        refreshToken: response.data.refresh_token
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Refreshes an existing session to extend its lifetime
   * @param {string} sessionId - Session ID to refresh
   * @returns {Promise<Object>} Updated session information
   */
  async refreshSession(sessionId) {
    if (!sessionId) {
      throw new Error('sessionId is required');
    }

    try {
      const response = await this.executeWithRetry(() =>
        this.httpClient.post(`/v1/sessions/${sessionId}/refresh`, {
          timestamp: Date.now()
        })
      );
      
      return {
        sessionId: response.data.session_id,
        token: response.data.token,
        expiresAt: response.data.expires_at
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Immediately terminates a session
   * @param {string} sessionId - Session ID to invalidate
   * @returns {Promise<Object>} Invalidation result
   */
  async invalidateSession(sessionId) {
    if (!sessionId) {
      throw new Error('sessionId is required');
    }

    try {
      await this.executeWithRetry(() =>
        this.httpClient.delete(`/v1/sessions/${sessionId}`)
      );
      
      return {
        success: true,
        sessionId: sessionId
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Gets current session information
   * @param {string} sessionId - Session ID to query
   * @returns {Promise<Object>} Session information
   */
  async getSession(sessionId) {
    if (!sessionId) {
      throw new Error('sessionId is required');
    }

    try {
      const response = await this.executeWithRetry(() =>
        this.httpClient.get(`/v1/sessions/${sessionId}`)
      );
      
      return {
        sessionId: response.data.session_id,
        userId: response.data.user_id,
        status: response.data.status,
        expiresAt: response.data.expires_at,
        metadata: response.data.metadata || {}
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Internal method to execute requests with retry logic
   * @private
   */
  async executeWithRetry(fn, attempt = 0) {
    try {
      return await fn();
    } catch (error) {
      if (attempt < this.retryAttempts && this.isRetryableError(error)) {
        await this.delay(Math.pow(2, attempt) * 1000);
        return this.executeWithRetry(fn, attempt + 1);
      }
      throw error;
    }
  }

  /**
   * Determines if an error is retryable
   * @private
   */
  isRetryableError(error) {
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
      return true;
    }
    if (error.response && (error.response.status === 429 || error.response.status >= 500)) {
      return true;
    }
    return false;
  }

  /**
   * Handles errors and returns structured response
   * @private
   */
  handleError(error) {
    if (error.response) {
      return {
        error: true,
        code: error.response.status,
        message: error.response.data?.message || 'Request failed'
      };
    }
    return {
      error: true,
      code: 'NETWORK_ERROR',
      message: error.message || 'Network error occurred'
    };
  }

  /**
   * Utility method to create a delay
   * @private
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Token utility functions
 */
export const TokenUtils = {
  /**
   * Parses a JWT token without verification
   * @param {string} token - JWT token string
   * @returns {Object|null} Decoded payload or null
   */
  parseToken(token) {
    if (!token || typeof token !== 'string') {
      return null;
    }
    
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    
    try {
      const payload = Buffer.from(parts[1], 'base64').toString('utf8');
      return JSON.parse(payload);
    } catch {
      return null;
    }
  },

  /**
   * Checks if a token is expired
   * @param {string} token - JWT token string
   * @returns {boolean} True if expired
   */
  isExpired(token) {
    const payload = this.parseToken(token);
    if (!payload || !payload.exp) {
      return true;
    }
    return Date.now() >= payload.exp * 1000;
  },

  /**
   * Gets the expiration date of a token
   * @param {string} token - JWT token string
   * @returns {Date|null} Expiration date or null
   */
  getExpiration(token) {
    const payload = this.parseToken(token);
    if (!payload || !payload.exp) {
      return null;
    }
    return new Date(payload.exp * 1000);
  }
};

/**
 * Session storage adapter interface
 */
export class SessionStorage {
  constructor(adapter) {
    this.adapter = adapter;
  }

  async save(sessionId, data) {
    return this.adapter.setItem(`session:${sessionId}`, JSON.stringify(data));
  }

  async get(sessionId) {
    const data = await this.adapter.getItem(`session:${sessionId}`);
    return data ? JSON.parse(data) : null;
  }

  async remove(sessionId) {
    return this.adapter.removeItem(`session:${sessionId}`);
  }
}

export default IdentityClient;
