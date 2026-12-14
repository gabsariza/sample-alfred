import { createSignupService } from './signup.js';

const service = createSignupService();
const demoUser = service.signup({
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'strong-password-123',
});

console.log('Signup demo user created:', demoUser);
