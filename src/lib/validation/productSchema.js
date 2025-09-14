import { z } from 'zod';

export const productSchema = z
  .object({
    name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
    description: z.string().min(10, 'Описание должно содержать минимум 10 символов'),
    wholesalePrice: z.number().min(0, 'Цена не может быть отрицательной'),
    unitPrice: z.number().min(0, 'Цена не может быть отрицательной').optional(),
    wholesaleOnly: z.boolean(),
    wholesaleMinQty: z.number().min(1, 'Минимальное количество должно быть больше 0'),
  })
  .refine(
    data => {
      if (!data.wholesaleOnly && (!data.unitPrice || data.unitPrice <= 0)) return false;
      return true;
    },
    {
      message: 'Розничная цена обязательна, если товар не только оптом',
      path: ['unitPrice'],
    },
  );
