'use client';

import { useFormContext } from 'react-hook-form';

import styles from './Input.module.scss';

export default function RHFInput({ name, ...props }) {
  const context = useFormContext();

  if (!context) {
    console.error(`RHFInput with name "${name}" must be used within a FormProvider.`);
    return null;
  }

  const {
    register,
    formState: { errors },
  } = context;

  // Для phone поля добавляем автозаполнение +996 и ограничение на цифры
  if (name === 'phone') {
    return (
      <div className={styles.wrapper}>
        <input
          {...register(name)}
          {...props}
          className={styles.input}
          placeholder="+996 XXX XXX XXX"
          onFocus={e => {
            if (!e.target.value) {
              e.target.value = '+996 ';
            }
          }}
          onInput={e => {
            // Разрешаем только цифры после +996
            let value = e.target.value;
            if (value.startsWith('+996')) {
              const afterPrefix = value.substring(4);
              const numbersOnly = afterPrefix.replace(/[^0-9]/g, '');
              e.target.value = '+996' + (numbersOnly ? ' ' + numbersOnly : '');
            }
          }}
        />
        {errors[name] && <span className={styles.error}>{errors[name]?.message}</span>}
      </div>
    );
  }

  // Для остальных полей используем обычный input
  return (
    <div className={styles.wrapper}>
      <input {...register(name)} {...props} className={styles.input} />
      {errors[name] && <span className={styles.error}>{errors[name]?.message}</span>}
    </div>
  );
}
