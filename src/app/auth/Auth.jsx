'use client';

import { useFormContext } from 'react-hook-form';

import { Button, RHFInput } from '@/components/ui';
import RHFProvider from '@/provider/FormProvider';

export default function Auth() {
  return (
    <RHFProvider defaultValues={{ email: '', password: '' }}>
      <FormBody />
    </RHFProvider>
  );
}

function FormBody() {
  // ⬇️ получаем методы формы из контекста
  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useFormContext();

  const onSubmit = data => {
    alert(JSON.stringify(data, null, 2));
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ width: 320, display: 'grid', gap: 12 }}>
      <RHFInput
        name="email"
        placeholder="Email"
        rules={{
          required: 'Обязательное поле',
          pattern: {
            value: /^[\w.-]+@([\w-]+\.)+[\w-]{2,4}$/i,
            message: 'Неверный email',
          },
        }}
      />

      <RHFInput
        name="password"
        type="password"
        placeholder="Password"
        rules={{
          required: 'Введите пароль',
          minLength: { value: 6, message: 'Мин. 6 символов' },
        }}
      />

      <Button type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
        Войти
      </Button>
    </form>
  );
}
