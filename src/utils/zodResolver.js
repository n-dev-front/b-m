import { zodResolver as originalZodResolver } from '@hookform/resolvers/zod';

export const zodResolver = (schema, options = {}) => {
  return originalZodResolver(schema, {
    ...options,
    errorMap: (issue, ctx) => {
      // Переводим ВСЕ ошибки на русский
      if (issue.code === 'invalid_type') {
        if (issue.expected === 'string' && issue.received === 'undefined') {
          return { message: 'Поле обязательно для заполнения' };
        }
        return { message: 'Неверный тип данных' };
      }

      if (issue.code === 'too_small') {
        if (issue.type === 'string') {
          return { message: 'Поле слишком короткое' };
        }
        return { message: 'Значение слишком маленькое' };
      }

      if (issue.code === 'too_big') {
        if (issue.type === 'string') {
          return { message: 'Поле слишком длинное' };
        }
        return { message: 'Значение слишком большое' };
      }

      if (issue.code === 'invalid_string') {
        return { message: 'Неверный формат строки' };
      }

      if (issue.code === 'custom') {
        return { message: issue.message || 'Ошибка валидации' };
      }

      // Для всех остальных ошибок
      return { message: 'Ошибка валидации' };
    },
  });
};
