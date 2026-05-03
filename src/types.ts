export enum VerificationLevel {
  LOW = 'low',
  STANDARD = 'standard',
  HIGH = 'high',
  STRICT = 'strict'
}

export interface IdentityOptions {
  name: string;
  verificationLevel?: VerificationLevel;
  metadata?: Record<string, unknown>;
}

export interface Identity {
  id: string;
  name: string;
  verificationLevel: VerificationLevel;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface VerificationResult {
  valid: boolean;
  verifiedAt?: string;
  message?: string;
}
