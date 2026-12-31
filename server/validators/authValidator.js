import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
    password: z.string().min(1, 'Password is required.').max(200),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
        .string()
        .min(10, 'New password must be at least 10 characters long.')
        .max(128)
        .regex(/[A-Za-z]/, 'Password must include a letter.')
        .regex(/[0-9]/, 'Password must include a number.'),
});
