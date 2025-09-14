'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { z } from 'zod';

import Button from '@/components/ui/button/Button';
import RHFInput from '@/components/ui/input/RHFInput';
import Modal from '@/components/ui/modal/Modal';
import {
  uploadProfilePhotoThunk,
  updateUserProfilePhotoThunk,
  getUserProfileThunk,
  updateBuyerProfileThunk,
  updateBuyerNameThunk,
} from '@/store/thunks/authThunks';
import { zodResolver } from '@/utils/zodResolver';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import Skeleton from 'react-loading-skeleton';
import { useDispatch, useSelector } from 'react-redux';

import 'react-loading-skeleton/dist/skeleton.css';

import styles from './EditProfile.module.scss';

const RESEND_SEC = 60;
const MAX_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

// ✅ схема валидации
const settingsSchema = z.object({
  name: z
    .string({ required_error: 'Введите имя', invalid_type_error: 'Имя должно быть строкой' })
    .trim()
    .min(2, 'Имя должно содержать минимум 2 символа'),
  phone: z
    .string({
      required_error: 'Введите номер телефона',
      invalid_type_error: 'Номер телефона должен быть строкой',
    })
    .regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/, 'Формат: +996 XXX XXX XXX'),
  code: z.string().optional(), // требуем в onSubmit при изменении номера
});

export default function EditProfile() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user: authUser, role } = useSelector(state => state.auth);
  const { profile } = useSelector(state => state.userProfile);

  // Используем реальные данные пользователя
  const user = useMemo(() => profile || {}, [profile]);
  const userId = user?.id;
  const originalPhoneRef = useRef(user?.phone || '');

  const methods = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '', code: '' },
    mode: 'onChange',
    shouldUnregister: true,
  });

  const { handleSubmit, watch, setError, clearErrors, setValue } = methods;
  const phone = watch('phone');

  // Обновляем значения формы при изменении user
  useEffect(() => {
    if (user) {
      setValue('name', user.name || '');
      setValue('phone', user.phone || '');
      setValue('code', '');
      originalPhoneRef.current = user.phone || '';
    }
  }, [user, setValue]);

  // --------- state ----------
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.profilePhoto || '');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [codeRequested, setCodeRequested] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false); // Убираем задержку скелетона
  const fileInputRef = useRef(null);
  const [allowPhoneEdit, setAllowPhoneEdit] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(null);
  const phoneInputRef = useRef(null);

  // Единый useEffect для cleanup и таймера
  useEffect(() => {
    // Таймер повторной отправки
    let resendTimer;
    if (secondsLeft > 0) {
      resendTimer = setInterval(() => setSecondsLeft(s => (s > 0 ? s - 1 : 0)), 100);
    }

    return () => {
      if (resendTimer) clearInterval(resendTimer);
      if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
    };
  }, [secondsLeft, avatarPreview]);

  const normalize = (v = '') => v.replace(/\s+/g, '');

  // флаги для кнопки Send
  const phoneValid = useMemo(() => /^\+996\d{9}$/.test(normalize(phone || '')), [phone]);
  const phoneChanged = useMemo(
    () => normalize(phone || '') !== normalize(originalPhoneRef.current || ''),
    [phone],
  );
  const canSend = phoneChanged && phoneValid && secondsLeft === 0;

  // При смене телефона сбрасываем код/таймер/ошибки
  useEffect(() => {
    setCodeRequested(false);
    setSecondsLeft(0);
    clearErrors(['phone', 'code']);
  }, [phone, clearErrors]);

  // ---------- avatar ----------
  const validateAndSetFile = useCallback(file => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) return toast.error('Поддерживаются JPG, PNG, WEBP');
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`Размер до ${MAX_MB} МБ`);

    const url = URL.createObjectURL(file);
    setAvatarFile(file);
    setAvatarPreview(prev => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
  }, []);

  const onPickFile = useCallback(
    e => {
      const file = e.target.files?.[0];
      validateAndSetFile(file);
      e.target.value = '';
    },
    [validateAndSetFile],
  );

  const onDrop = useCallback(
    e => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      validateAndSetFile(file);
    },
    [validateAndSetFile],
  );

  // ---------- код по телефону ----------
  const onSendCode = useCallback(async () => {
    if (!phoneChanged) {
      setError('phone', { type: 'validate', message: 'Измените номер, чтобы отправить код' });
      return;
    }
    if (!phoneValid) {
      setError('phone', { type: 'validate', message: 'Формат: +996 XXX XXX XXX' });
      return;
    }
    try {
      // TODO: POST /auth/send-code
      await new Promise(res => setTimeout(res, 200)); // Уменьшили с 400ms до 200ms
      setCodeRequested(true);
      setSecondsLeft(RESEND_SEC);
      toast.success('Код отправлен');
    } catch {
      toast.error('Не удалось отправить код');
    }
  }, [phoneChanged, phoneValid, setError]);

  // Обработчики модалки
  const handlePhoneModalConfirm = useCallback(() => {
    setAllowPhoneEdit(true);
    setShowPhoneModal(false);
    // Фокусируемся на поле номера
    setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 100);
  }, []);

  const handlePhoneModalCancel = useCallback(async () => {
    setAllowPhoneEdit(false);
    setShowPhoneModal(false);
    setValue('phone', user.phone);
    setValue('code', '');

    // Сохраняем только имя и фото
    if (pendingSubmit) {
      try {
        if (avatarFile) {
          await dispatch(uploadProfilePhotoThunk(avatarFile))
            .unwrap()
            .then(uploadRes => {
              dispatch(updateUserProfilePhotoThunk({ profilePhoto: uploadRes }));
            });
        }
        if (userId) {
          await dispatch(updateBuyerNameThunk({ id: userId, name: pendingSubmit.name })).unwrap();
          await dispatch(getUserProfileThunk({ role, id: userId })).unwrap();
          toast.success('Данные профиля обновлены');
          router.push('/profile');
        }
      } catch (e) {
        toast.error(e?.message || 'Не удалось сохранить');
      }
    }
    setPendingSubmit(null);
  }, [avatarFile, userId, role, dispatch, router, setValue, user.phone, pendingSubmit]);

  const onSubmit = useCallback(
    async data => {
      // Если меняется только имя или фото (номер не меняется)
      if (!phoneChanged) {
        // Показываем модалку с вопросом о смене номера
        setPendingSubmit(data);
        setShowPhoneModal(true);
        return;
      }
      try {
        if (avatarFile) {
          const uploadRes = await dispatch(uploadProfilePhotoThunk(avatarFile)).unwrap();
          await dispatch(updateUserProfilePhotoThunk({ photo: uploadRes })).unwrap();
        }
        if (userId) {
          const payload = {
            id: userId,
            name: data.name,
            phone: data.phone,
          };
          if (allowPhoneEdit && phoneChanged) {
            payload.code = data.code;
          }
          await dispatch(updateBuyerProfileThunk(payload)).unwrap();
          await dispatch(getUserProfileThunk({ role, id: userId })).unwrap();
          toast.success('Данные профиля обновлены');
          router.push('/profile');
        }
      } catch (e) {
        toast.error(e?.message || 'Не удалось сохранить');
      }
    },
    [avatarFile, userId, role, dispatch, router, allowPhoneEdit, phoneChanged],
  );

  const initials =
    (user?.name || 'U')
      .split(' ')
      .map(w => w[0]?.toUpperCase())
      .slice(0, 2)
      .join('') || 'U';

  if (showSkeleton) {
    return (
      <section className={styles.page}>
        <div className={styles.card}>
          <div className={styles.header}>
            <Skeleton width={200} height={20} />
            <Skeleton width={72} height={32} />
          </div>

          <div className={styles.avatarBlock}>
            <Skeleton circle width={104} height={104} />
            <div style={{ height: 10 }} />
            <Skeleton width={150} height={36} />
            <div style={{ height: 6 }} />
            <Skeleton width={90} height={20} />
          </div>

          <div className={styles.form}>
            <Skeleton height={44} />
            <Skeleton height={44} />
            <Skeleton height={44} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Редактировать профиль</h1>
          <Link href="/profile" className={styles.backLink} prefetch={true}>
            Назад
          </Link>
        </div>

        {/* AVATAR */}
        <div className={styles.avatarBlock} onDragOver={e => e.preventDefault()} onDrop={onDrop}>
          <div className={styles.avatarRing}>
            {avatarPreview ? (
              <Image
                className={styles.avatar}
                src={avatarPreview}
                alt="avatar"
                width={104}
                height={104}
                priority
              />
            ) : (
              <div className={styles.avatarFallback}>{initials}</div>
            )}

            <button
              type="button"
              className={styles.editBadge}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Выбрать фото"
              title="Выбрать фото"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Zm17.71-10.04a1.003 1.003 0 0 0 0-1.42l-2.5-2.5a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.99-1.66Z"
                />
              </svg>
            </button>
          </div>

          <div className={styles.avatarActions}>
            <button
              type="button"
              className={styles.outlineBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              Загрузить фото
            </button>
            {avatarPreview && (
              <button
                type="button"
                className={styles.textBtn}
                onClick={() => {
                  if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
                  setAvatarPreview(user?.profilePhoto || '');
                  setAvatarFile(null);
                }}
              >
                Удалить
              </button>
            )}
          </div>

          <p className={styles.hint}>
            JPG, PNG или WEBP до {MAX_MB} МБ. Можно перетащить файл сюда.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED.join(',')}
            className={styles.hiddenInput}
            onChange={onPickFile}
          />
        </div>

        {/* FORM */}
        <FormProvider {...methods}>
          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <label className={styles.label} htmlFor="name">
              Имя
            </label>
            <RHFInput name="name" placeholder="Ваше имя" id="name" />

            <label className={styles.label} htmlFor="phone">
              Телефон
            </label>
            <div className={styles.fieldActionWrap}>
              <RHFInput
                name="phone"
                placeholder="+996 XXX XXX XXX"
                id="phone"
                ref={phoneInputRef}
              />
              <button
                type="button"
                className={styles.sendBtn}
                onClick={onSendCode}
                disabled={!canSend}
                aria-label="Отправить код"
                title={
                  !phoneChanged
                    ? 'Измените номер'
                    : !phoneValid
                      ? 'Неверный формат'
                      : secondsLeft > 0
                        ? `Повторно через ${secondsLeft}s`
                        : ''
                }
              >
                {secondsLeft > 0 ? `Повторно (${secondsLeft}s)` : 'Send'}
              </button>
            </div>

            {codeRequested && phoneChanged && (
              <>
                <label className={styles.label} htmlFor="code">
                  Код из SMS
                </label>
                <RHFInput name="code" placeholder="Например: 1234" inputMode="numeric" id="code" />
              </>
            )}

            <div className={styles.actions}>
              <Link href="/profile" className={styles.secondary} prefetch={true}>
                Отмена
              </Link>
              <Button type="submit" variant="primary" size="large">
                Сохранить
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>

      {/* Модалка для подтверждения смены номера при сабмите */}
      <Modal
        isOpen={showPhoneModal}
        onClose={() => setShowPhoneModal(false)}
        title="Изменить номер телефона?"
        confirmText="Да"
        cancelText="Нет"
        onConfirm={handlePhoneModalConfirm}
        onCancel={handlePhoneModalCancel}
      >
        <p>
          Вы действительно хотите изменить номер телефона? Для этого потребуется подтверждение по
          SMS.
        </p>
      </Modal>
    </section>
  );
}
