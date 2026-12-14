import { randomBytes, scryptSync } from 'node:crypto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

/**
 * Validates user signup input fields.
 * @param {{ email?: string, password?: string, name?: string }} input
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateSignupInput({ email, password, name } = {}) {
  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Creates an in-memory user signup service.
 */
export function createSignupService() {
  const usersByEmail = new Map();

  function signup({ email, password, name } = {}) {
    const validation = validateSignupInput({ email, password, name });
    if (!validation.valid) {
      const error = new Error(validation.errors.join(' '));
      error.code = 'VALIDATION_ERROR';
      error.details = validation.errors;
      throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (usersByEmail.has(normalizedEmail)) {
      const error = new Error('An account with this email already exists.');
      error.code = 'DUPLICATE_EMAIL';
      throw error;
    }

    const user = {
      id: randomBytes(8).toString('hex'),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    usersByEmail.set(normalizedEmail, user);

    const { passwordHash: _omitted, ...publicUser } = user;
    return publicUser;
  }

  function countUsers() {
    return usersByEmail.size;
  }

  return {
    signup,
    countUsers,
  };
}
