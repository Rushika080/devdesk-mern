import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));
// bcrypt only uses the first 72 bytes
const password = z.string().min(8, 'Password needs 8+ characters').max(72);
const newPassword = password.refine(
  (value) => Buffer.byteLength(value, 'utf8') <= 72,
  'Password must be at most 72 UTF-8 bytes',
);

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  email,
  password: newPassword,
});
export const loginSchema = z.object({ email, password });
export const updateNameSchema = z.object({ name: z.string().trim().min(1, 'Name is required').max(60) });
export const changePasswordSchema = z.object({ currentPassword: password, newPassword });
