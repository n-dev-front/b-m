'use client';

import { useState, useEffect } from 'react';

import { getUserProfileThunk } from '@/store/thunks/authThunks';
import { updateSellerProfileThunk } from '@/store/thunks/sellerThunks';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useSelector, useDispatch } from 'react-redux';

import { Loader } from '../../ui';
import SellerEditProfile from '../SellerEditProfile/SellerEditProfile';

export default function SellerEditProfileContainer() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { profile: user, isLoading } = useSelector(state => state.userProfile);
  const { user: authUser, isAuth } = useSelector(state => state.auth);

  const [formData, setFormData] = useState({
    storeName: '',
    marketLocationId: '',
    name: '',
    phone: '',
    code: '',
  });

  const [originalPhone, setOriginalPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuth && authUser?.id) {
      dispatch(getUserProfileThunk({ role: 'seller', id: authUser.id }));
    }
  }, [isAuth, authUser?.id, dispatch]);

  useEffect(() => {
    if (user) {
      // Убираем +996 из номера для отображения в поле ввода
      const cleanPhone = (user.phone || '').replace(/^\+?996/, '');

      setFormData({
        storeName: user.storeName || '',
        marketLocationId: user.marketLocationId || '',
        name: user.name || '',
        phone: cleanPhone,
        code: '',
      });
      setOriginalPhone(cleanPhone);
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async e => {
    if (e) e.preventDefault();

    if (!authUser?.id) {
      toast.error('Пользователь не авторизован');
      return;
    }

    setIsSubmitting(true);

    try {
      // Создаем baseline для сравнения (как в React Native коде)
      const baseline = {
        name: (user?.name || '').trim(),
        phone: (user?.phone || '').replace(/^\+?996/, ''),
        storeName: (user?.storeName || '').trim(),
        marketLocationId: (user?.marketLocationId || '').trim(),
      };

      // Проверяем изменения относительно baseline
      const isNameChanged = (formData.name || '').trim() !== baseline.name;
      const isPhoneChanged = (formData.phone || '').trim() !== baseline.phone;
      const isStoreNameChanged = (formData.storeName || '').trim() !== baseline.storeName;
      const isAddressChanged =
        (formData.marketLocationId || '').trim() !== baseline.marketLocationId;

      // Проверяем есть ли вообще изменения
      const hasChanges = isNameChanged || isPhoneChanged || isStoreNameChanged || isAddressChanged;

      if (!hasChanges) {
        toast.info('Нет изменений для сохранения');
        setIsSubmitting(false);
        return;
      }

      // Валидация только для измененных полей (как в React Native)
      if (isNameChanged && (!formData.name || formData.name.trim().length < 2)) {
        toast.error('Имя должно содержать минимум 2 символа');
        setIsSubmitting(false);
        return;
      }

      if (isStoreNameChanged && (!formData.storeName || formData.storeName.trim().length < 2)) {
        toast.error('Название магазина должно содержать минимум 2 символа');
        setIsSubmitting(false);
        return;
      }

      if (isAddressChanged && formData.marketLocationId && formData.marketLocationId.trim()) {
        const marketId = parseInt(formData.marketLocationId.trim());
        if (isNaN(marketId) || marketId <= 0) {
          toast.error('ID рынка должен быть положительным числом');
          setIsSubmitting(false);
          return;
        }
      }

      // Валидация телефона только если он изменился
      if (isPhoneChanged) {
        if (!/^[0-9]{9}$/.test((formData.phone || '').trim())) {
          toast.error('Номер должен содержать 9 цифр');
          setIsSubmitting(false);
          return;
        }
        if (!formData.code || !/^[0-9]{4,6}$/.test(formData.code.trim())) {
          toast.error('Введите код из SMS');
          setIsSubmitting(false);
          return;
        }
      }

      // Создаем payload с базовыми полями + только измененными
      const payload = {
        name: formData.name.trim(),
        storeName: formData.storeName.trim(),
      };

      // Обрабатываем marketLocationId - отправляем только если это валидное число
      if (formData.marketLocationId && formData.marketLocationId.trim()) {
        const marketId = parseInt(formData.marketLocationId.trim());
        if (!isNaN(marketId) && marketId > 0) {
          // Если это число, отправляем как число
          payload.marketLocationId = marketId;
        }
        // Если это не число, не отправляем это поле (API ожидает только число)
      }

      // Добавляем телефон и код только если телефон изменился
      if (isPhoneChanged) {
        payload.phone = `+996${formData.phone.trim()}`;
        if (formData.code && formData.code.trim()) {
          payload.code = formData.code.trim();
        }
      }
      // Если телефон не изменился, НЕ отправляем его вообще

      // Проверяем есть ли изменения
      if (!hasChanges) {
        toast.info('Нет изменений для сохранения');
        setIsSubmitting(false);
        return;
      }

      await dispatch(
        updateSellerProfileThunk({
          id: authUser.id,
          sellerData: payload,
        }),
      ).unwrap();

      // Обновляем профиль продавца
      await dispatch(getUserProfileThunk({ role: 'seller', id: authUser.id }));

      toast.success('Профиль успешно обновлен!');
      router.push('/profile');
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);

      // Обработка ошибок по типам (как в React Native)
      const errorMessage = error?.response?.data?.message || error?.message || 'Ошибка сети';

      if (/phone|телефон/i.test(errorMessage)) {
        toast.error('Ошибка с номером телефона: ' + errorMessage);
      } else if (/name|имя/i.test(errorMessage)) {
        toast.error('Ошибка с именем: ' + errorMessage);
      } else if (/store|магазин/i.test(errorMessage)) {
        toast.error('Ошибка с названием магазина: ' + errorMessage);
      } else if (/address|адрес/i.test(errorMessage)) {
        toast.error('Ошибка с адресом: ' + errorMessage);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/profile');
  };

  if (!isAuth || !authUser) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          color: 'white',
        }}
      >
        Пожалуйста, войдите в систему
      </div>
    );
  }

  if (isLoading) {
    return <Loader />;
  }

  return (
    <SellerEditProfile
      formData={formData}
      onInputChange={handleInputChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      isSubmitting={isSubmitting}
      originalPhone={originalPhone}
      originalData={{
        name: user?.name || '',
        storeName: user?.storeName || '',
        marketLocationId: user?.marketLocationId || '',
      }}
    />
  );
}
