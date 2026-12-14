import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createSignupService, validateSignupInput } from '../src/signup.js';

describe('validateSignupInput', () => {
  it('accepts valid signup input', () => {
    const result = validateSignupInput({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'strong-password-123',
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, []);
  });

  it('rejects missing or invalid fields', () => {
    const result = validateSignupInput({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    assert.equal(result.valid, false);
    assert.equal(result.errors.length, 3);
  });
});

describe('createSignupService', () => {
  it('registers a new user and omits the password hash from the response', () => {
    const service = createSignupService();
    const user = service.signup({
      name: '  Ada Lovelace  ',
      email: 'Ada@Example.com',
      password: 'strong-password-123',
    });

    assert.equal(user.name, 'Ada Lovelace');
    assert.equal(user.email, 'ada@example.com');
    assert.ok(user.id);
    assert.ok(user.createdAt);
    assert.equal('passwordHash' in user, false);
    assert.equal(service.countUsers(), 1);
  });

  it('throws DUPLICATE_EMAIL when registering the same email twice', () => {
    const service = createSignupService();
    service.signup({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'strong-password-123',
    });

    assert.throws(
      () =>
        service.signup({
          name: 'Ada Again',
          email: 'ADA@example.com',
          password: 'another-password-456',
        }),
      (err) => err.code === 'DUPLICATE_EMAIL'
    );
  });

  it('throws VALIDATION_ERROR for invalid input', () => {
    const service = createSignupService();

    assert.throws(
      () => service.signup({ name: '', email: 'bad', password: '123' }),
      (err) => err.code === 'VALIDATION_ERROR' && err.details.length === 3
    );
  });
});
