'use client';

import { useEffect, useState } from 'react';

import Button from '@/components/ui/button/Button';
import RHFInput from '@/components/ui/input/RHFInput';
import { ButtonSpinner } from '@/components/ui/spinner/ButtonSpinner';
import RHFProvider from '@/provider/FormProvider';
import { registerSchema } from '@/schemas/loginSchema';
import { registerThunk } from '@/store/thunks/authThunks';
import { zodResolver } from '@/utils/zodResolver';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useDispatch } from 'react-redux';

import styles from './RegisterForm.module.scss';

export default function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();

  const methods = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      phone: '',
      password: '',
    },
  });

  useEffect(() => {
    if (showSkeleton) {
      const timer = setTimeout(() => setShowSkeleton(false), 50);
      return () => clearTimeout(timer);
    }
  }, [showSkeleton]);

  const onSubmit = async (data, event) => {
    // Предотвращаем обновление страницы
    if (event) {
      event.preventDefault();
    }

    setIsLoading(true);
    try {
      // Очищаем номер телефона от пробелов
      const cleanedData = {
        ...data,
        phone: data.phone.replace(/\s/g, ''),
      };

      await dispatch(registerThunk(cleanedData)).unwrap();
      toast.success('Регистрация успешна!');
      router.replace('/', { scroll: false });
    } catch (error) {
      toast.error(error.message || 'Ошибка регистрации');
    } finally {
      setIsLoading(false);
    }
  };

  if (showSkeleton) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.formContainer}>
          <Skeleton height={32} width={250} className={styles.titleSkeleton} />
          <Skeleton height={56} count={3} className={styles.inputSkeleton} />
          <Skeleton height={48} width="100%" className={styles.buttonSkeleton} />
          <Skeleton height={20} width={200} className={styles.linkSkeleton} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.formContainer}>
        <h1 className={styles.title}>Регистрация</h1>

        <RHFProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className={styles.form}>
            <RHFInput name="name" placeholder="Ваше имя" type="text" />

            <RHFInput name="phone" placeholder="Номер телефона" type="tel" />

            <RHFInput name="password" placeholder="Пароль" type="password" />

            <Button
              type="submit"
              variant="primary"
              size="large"
              disabled={isLoading}
              className={styles.submitButton}
            >
              {isLoading ? (
                <>
                  <ButtonSpinner /> Регистрация...
                </>
              ) : (
                <>
                  Зарегистрироваться
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12H19M19 12L12 5M19 12L12 19"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </Button>
          </form>
        </RHFProvider>

        <p className={styles.loginLink}>
          Уже есть аккаунт?{' '}
          <Link href="/login" prefetch={true}>
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}
