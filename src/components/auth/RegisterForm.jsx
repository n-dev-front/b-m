'use client';

import { useCallback, useEffect, useState } from 'react';

import Button from '@/components/ui/button/Button';
import RHFInput from '@/components/ui/input/RHFInput';
import { ButtonSpinner } from '@/components/ui/spinner/ButtonSpinner';
import { registerSchema } from '@/lib/loginSchema';
import RHFProvider from '@/provider/FormProvider';
import { registerThunk } from '@/store/thunks/authThunks';
import { sendSmsCodeThunk, verifySmsCodeThunk } from '@/store/thunks/smsThunks';
import { zodResolver } from '@/utils/zodResolver';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useDispatch, useSelector } from 'react-redux';

import styles from './RegisterForm.module.scss';

export default function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const dispatch = useDispatch();
  const router = useRouter();

  const { sms, auth } = useSelector(state => state);

  const methods = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      phone: '',
      password: '',
      code: '',
    },
  });

  const { watch, setValue } = methods;
  const phoneValue = watch('phone');

  // Объединенный useEffect для управления состоянием
  useEffect(() => {
    // Таймер для повторной отправки кода
    if (secondsLeft > 0) {
      const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [secondsLeft]);

  useEffect(() => {
    // Очистка состояния при монтировании компонента
    dispatch({ type: 'sms/resetSmsState' });
    setCodeSent(false);
    setSecondsLeft(0);
  }, [dispatch]);

  useEffect(() => {
    // Синхронизация с Redux состоянием SMS
    if (sms.codeSent) {
      setCodeSent(true);
      setSecondsLeft(60);
    }

    // Очистка скелетона
    if (showSkeleton) {
      const timer = setTimeout(() => setShowSkeleton(false), 50);
      return () => clearTimeout(timer);
    }
  }, [sms.codeSent, showSkeleton]);

  // Отправка SMS кода
  const handleSendCode = useCallback(async () => {
    if (!phoneValue || !/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/.test(phoneValue)) {
      toast.error('Введите корректный номер телефона');
      return;
    }

    try {
      const cleanPhone = phoneValue.replace(/\s/g, '');
      await dispatch(sendSmsCodeThunk(cleanPhone)).unwrap();
      toast.success('Код отправлен на ваш номер');
    } catch (error) {
      toast.error(error.message || 'Ошибка отправки кода');
    }
  }, [phoneValue, dispatch]);

  const onSubmit = async (data, event) => {
    // Предотвращаем обновление страницы
    if (event) {
      event.preventDefault();
    }

    // Проверяем, что код отправлен
    if (!codeSent) {
      toast.error('Сначала отправьте код подтверждения');
      return;
    }

    setIsLoading(true);
    try {
      // Очищаем номер телефона от пробелов
      const cleanPhone = data.phone.replace(/\s/g, '');

      // Верифицируем код и регистрируем пользователя
      const result = await dispatch(
        verifySmsCodeThunk({
          phone: cleanPhone,
          code: data.code,
          name: data.name,
          password: data.password,
        }),
      ).unwrap();

      // Если API вернул токен и данные пользователя, обновляем auth состояние напрямую
      if (result.token && result.user) {
        // Очищаем SMS состояние
        dispatch({ type: 'sms/resetSmsState' });

        // Очищаем userProfile чтобы избежать конфликтов ролей
        dispatch({ type: 'userProfile/resetProfile' });

        // Убеждаемся, что роль buyer для новых регистраций
        const userRole = result.user.role || 'buyer';

        // Обновляем auth состояние напрямую без дополнительных запросов
        dispatch({
          type: 'auth/loginThunk/fulfilled',
          payload: {
            token: result.token,
            user: { ...result.user, role: userRole },
            role: userRole,
          },
        });

        // Принудительно обновляем localStorage для redux-persist
        if (typeof window !== 'undefined') {
          const currentState = JSON.parse(localStorage.getItem('persist:root') || '{}');
          if (currentState.auth) {
            const authState = JSON.parse(currentState.auth);
            authState.token = result.token;
            authState.user = { ...result.user, role: userRole };
            authState.role = userRole;
            authState.isAuth = true;
            currentState.auth = JSON.stringify(authState);
            localStorage.setItem('persist:root', JSON.stringify(currentState));
          }
        }
      }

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

            <div className={styles.phoneField}>
              <RHFInput name="phone" placeholder="+996 XXX XXX XXX" type="tel" />
              <button
                type="button"
                className={styles.sendCodeBtn}
                onClick={handleSendCode}
                disabled={
                  !phoneValue ||
                  !/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/.test(phoneValue) ||
                  secondsLeft > 0 ||
                  sms.isLoading
                }
              >
                {sms.isLoading ? (
                  <ButtonSpinner />
                ) : secondsLeft > 0 ? (
                  `Повторно (${secondsLeft}s)`
                ) : (
                  'Отправить код'
                )}
              </button>
            </div>

            {codeSent && (
              <RHFInput
                name="code"
                placeholder="Код из SMS"
                type="text"
                inputMode="numeric"
                maxLength="6"
              />
            )}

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
