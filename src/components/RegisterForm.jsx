'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import { Button, RHFInput } from '@/components/ui';
import RHFProvider from '@/provider/FormProvider';
import { registerSchema } from '@/schemas/loginSchema';
import { registerThunk } from '@/store/thunks/authThunks';

export default function RegisterForm() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { isLoading } = useSelector(state => state.auth);

  const methods = useForm({
    mode: 'onTouched',
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      phone: '',
      password: '',
    },
  });

  const onSubmit = async data => {
    const result = await dispatch(registerThunk(data));

    if (registerThunk.fulfilled.match(result)) {
      toast.success('✅ Регистрация прошла успешно!');
      router.push('/');
    } else {
      const errorMessage = result.payload;
      const translatedErrors = {
        'Phone number already exists': '📱 Такой номер уже зарегистрирован',
        'Name already exists': '👤 Имя пользователя уже занято',
        'User already exists': '👥 Такой пользователь уже существует',
      };
      const translated = translatedErrors[errorMessage] || '❌ Ошибка при регистрации';
      toast.error(translated);
    }
  };

  return (
    <RHFProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <RHFInput name="name" placeholder="Имя" />
        <RHFInput name="phone" placeholder="Номер телефона" />
        <RHFInput name="password" placeholder="Пароль" type="password" />
        <Button type="submit" disabled={isLoading} style={{ marginTop: 12, width: '100%' }}>
          Зарегистрироваться
        </Button>
      </form>
    </RHFProvider>
  );
}
