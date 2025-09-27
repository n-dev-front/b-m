import z from 'zod';

export const loginSchema = z.object({
  phone: z
    .string()
    .min(1, 'Введите номер телефона')
    .regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/, 'Формат: +996 XXX XXX XXX'),

  password: z
    .string()
    .min(1, 'Введите пароль')
    .min(6, 'Пароль должен содержать минимум 6 символов'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/, 'Формат: +996 XXX XXX XXX'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  code: z.string().min(4, 'Введите код из SMS').max(6, 'Код должен содержать 4-6 цифр'),
});
