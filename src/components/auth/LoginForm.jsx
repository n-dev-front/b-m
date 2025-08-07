'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useDispatch } from 'react-redux';

import Button from '@/components/ui/button/Button';
import RHFInput from '@/components/ui/input/RHFInput';
import Loader from '@/components/ui/spinner/Loader';
import RHFProvider from '@/provider/FormProvider';
import { loginSchema } from '@/schemas/loginSchema';
import { loginThunk } from '@/store/thunks/authThunks';

import styles from './LoginForm.module.scss';

export default function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const dispatch = useDispatch();
  const router = useRouter();

  const methods = useForm({
    resolver: zodResolver(loginSchema),
  });

  // Имитация загрузки скелетона
  useEffect(() => {
    const timer = setTimeout(() => setShowSkeleton(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const onSubmit = async data => {
    setIsLoading(true);
    try {
      // Очищаем номер телефона от пробелов
      const cleanedData = {
        ...data,
        phone: data.phone.replace(/\s/g, ''),
      };

      await dispatch(loginThunk(cleanedData)).unwrap();
      toast.success('Успешный вход!');
      router.push('/');
    } catch (error) {
      toast.error(error.message || 'Ошибка входа');
      // Предотвращаем обновление страницы при ошибке
      event?.preventDefault();
    } finally {
      setIsLoading(false);
    }
  };

  if (showSkeleton) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.formContainer}>
          <Skeleton height={32} width={200} className={styles.titleSkeleton} />
          <Skeleton height={56} count={2} className={styles.inputSkeleton} />
          <Skeleton height={48} width="100%" className={styles.buttonSkeleton} />
          <Skeleton height={20} width={250} className={styles.linkSkeleton} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.formContainer}>
        <h1 className={styles.title}>Вход в аккаунт</h1>

        <RHFProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className={styles.form}>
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
                  <Loader size="small" color="white" />
                  Вход...
                </>
              ) : (
                <>
                  Войти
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

        <p className={styles.registerLink}>
          Нет аккаунта? <Link href="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  );
}
