'use client';

import { useState } from 'react';

import {
  IoCloseOutline,
  IoPersonOutline,
  IoCallOutline,
  IoStorefrontOutline,
  IoLocationOutline,
  IoCheckmarkOutline,
} from 'react-icons/io5';

import styles from './SellerEditProfile.module.scss';

export default function SellerEditProfile({
  formData,
  onInputChange,
  onSubmit,
  onCancel,
  isSubmitting,
  originalPhone,
  originalData = {},
}) {
  const [errors, setErrors] = useState({});
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [isPhoneChanged, setIsPhoneChanged] = useState(false);

  const validateField = (field, value) => {
    const newErrors = { ...errors };

    switch (field) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Имя обязательно';
        } else if (value.trim().length < 2) {
          newErrors.name = 'Имя должно содержать минимум 2 символа';
        } else {
          delete newErrors.name;
        }
        break;
      case 'phone':
        if (!value.trim()) {
          newErrors.phone = 'Номер телефона обязателен';
        } else if (!/^\+996\d{9}$/.test(value.replace(/\s/g, ''))) {
          newErrors.phone = 'Введите корректный номер телефона (+996XXXXXXXXX)';
        } else {
          delete newErrors.phone;
        }
        break;
      case 'storeName':
        if (!value.trim()) {
          newErrors.storeName = 'Название магазина обязательно';
        } else if (value.trim().length < 2) {
          newErrors.storeName = 'Название должно содержать минимум 2 символа';
        } else {
          delete newErrors.storeName;
        }
        break;
      case 'marketLocationId':
        if (value.trim()) {
          const marketId = parseInt(value.trim());
          if (isNaN(marketId) || marketId <= 0) {
            newErrors.marketLocationId = 'ID рынка должен быть положительным числом';
          } else {
            delete newErrors.marketLocationId;
          }
        } else {
          delete newErrors.marketLocationId; // Поле необязательное
        }
        break;
      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    // Специальная обработка для телефона - убираем +996 и оставляем только цифры
    if (field === 'phone') {
      const cleanPhone = value
        .replace(/^\+?996/, '')
        .replace(/\D/g, '')
        .slice(0, 9);
      onInputChange(field, cleanPhone);
      validateField(field, cleanPhone);

      // Проверяем изменился ли телефон
      const phoneChanged = cleanPhone !== originalPhone.replace(/^\+?996/, '');
      setIsPhoneChanged(phoneChanged);

      // Показываем поле кода только если телефон изменился
      if (phoneChanged) {
        setShowCodeInput(true);
      } else {
        setShowCodeInput(false);
        onInputChange('code', ''); // Очищаем код если телефон не изменился
      }
    } else {
      onInputChange(field, value);
      validateField(field, value);
    }
  };

  const handleSendCode = () => {
    if (formData.phone.trim() && isPhoneChanged) {
      setShowCodeInput(true);
      // TODO: Добавить API вызов для отправки кода
    }
  };

  const handleSubmit = e => {
    e.preventDefault();

    // Проверяем изменения
    const isNameChanged = (formData.name || '').trim() !== (originalData.name || '');
    const isPhoneChanged =
      (formData.phone || '').trim() !== (originalPhone || '').replace(/^\+?996/, '');
    const isStoreNameChanged = (formData.storeName || '').trim() !== (originalData.storeName || '');
    const isAddressChanged =
      (formData.marketLocationId || '').trim() !== (originalData.marketLocationId || '');

    // Валидируем только измененные поля (как в React Native)
    const isNameValid = !isNameChanged || validateField('name', formData.name);
    const isPhoneValid = !isPhoneChanged || validateField('phone', formData.phone);
    const isStoreValid = !isStoreNameChanged || validateField('storeName', formData.storeName);
    const isAddressValid =
      !isAddressChanged || validateField('marketLocationId', formData.marketLocationId);

    if (isNameValid && isPhoneValid && isStoreValid && isAddressValid) {
      onSubmit();
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Редактировать профиль</h2>
          <button type="button" className={styles.closeBtn} onClick={onCancel}>
            <IoCloseOutline size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="name" className={styles.label}>
              <IoPersonOutline size={20} />
              Имя
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={e => handleInputChange('name', e.target.value)}
              className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
              placeholder="Введите ваше имя"
            />
            {errors.name && <span className={styles.errorText}>{errors.name}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="phone" className={styles.label}>
              <IoCallOutline size={20} />
              Номер телефона
            </label>
            <div className={styles.phoneInputContainer}>
              <div className={styles.phonePrefix}>+996</div>
              <input
                id="phone"
                type="tel"
                className={`${styles.input} ${styles.phoneInput} ${errors.phone ? styles.inputError : ''}`}
                value={formData.phone}
                onChange={e => handleInputChange('phone', e.target.value)}
                placeholder="500 123 456"
                maxLength="9"
              />
              <button
                type="button"
                className={styles.sendCodeBtn}
                onClick={handleSendCode}
                disabled={!formData.phone.trim() || !isPhoneChanged}
              >
                Отправить код
              </button>
            </div>
            {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
          </div>

          {isPhoneChanged && (
            <div className={styles.formGroup}>
              <label htmlFor="code" className={styles.label}>
                <IoCheckmarkOutline size={20} />
                Код подтверждения
              </label>
              <input
                id="code"
                type="text"
                value={formData.code}
                onChange={e => handleInputChange('code', e.target.value)}
                className={`${styles.input} ${errors.code ? styles.inputError : ''}`}
                placeholder="Введите код из SMS"
                maxLength="6"
              />
              {errors.code && <span className={styles.errorText}>{errors.code}</span>}
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="storeName" className={styles.label}>
              <IoStorefrontOutline size={20} />
              Название магазина
            </label>
            <input
              id="storeName"
              type="text"
              value={formData.storeName}
              onChange={e => handleInputChange('storeName', e.target.value)}
              className={`${styles.input} ${errors.storeName ? styles.inputError : ''}`}
              placeholder="Введите название магазина"
            />
            {errors.storeName && <span className={styles.errorText}>{errors.storeName}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="marketLocationId" className={styles.label}>
              <IoLocationOutline size={20} />
              ID рынка
            </label>
            <input
              id="marketLocationId"
              type="text"
              value={formData.marketLocationId}
              onChange={e => handleInputChange('marketLocationId', e.target.value)}
              className={`${styles.input} ${errors.marketLocationId ? styles.inputError : ''}`}
              placeholder="Введите ID рынка (например: 128)"
            />
            {errors.marketLocationId && (
              <span className={styles.errorText}>{errors.marketLocationId}</span>
            )}
            <div className={styles.helpText}>
              Введите числовой ID рынка (например: 128) или оставьте пустым
            </div>
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Отмена
            </button>
            <button type="submit" className={styles.saveBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
