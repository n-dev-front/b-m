import z from 'zod';

export const loginSchema = z.object({
  phone: z
    .string()
    .min(10, 'Введите номер телефона')
    .regex(/^\+996\s?\d{9}$/, 'Формат: +996XXXXXXXXX'),

  password: z.string().min(6, 'Мин. 6 символов'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  phone: z.string().regex(/^\+996\s?\d{9}$/, 'Номер должен быть в формате +996XXXXXXXXX'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
});
