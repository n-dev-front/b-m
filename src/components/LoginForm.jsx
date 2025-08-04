'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';

import { Button, RHFInput } from '@/components/ui';
import RHFProvider from '@/provider/FormProvider';
import { loginSchema } from '@/schemas/loginSchema';
import { loginThunk } from '@/store/thunks/authThunks';

export default function LoginForm() {
  const dispatch = useDispatch();
  const { isLoading } = useSelector(state => state.auth);

  const methods = useForm({
    mode: 'onTouched',
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const onSubmit = data => {
    dispatch(loginThunk(data));
  };

  return (
    <RHFProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <RHFInput name="phone" placeholder="Номер телефона" />
        <RHFInput name="password" placeholder="Пароль" type="password" />
        <Button type="submit" disabled={isLoading} style={{ marginTop: 12, width: '100%' }}>
          Войти
        </Button>
      </form>
    </RHFProvider>
  );
}
