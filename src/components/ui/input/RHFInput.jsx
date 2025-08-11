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

  const hasError = !!errors[name];

  // Спец-логика для телефона остаётся
  if (name === 'phone') {
    return (
      <div className={styles.wrapper}>
        <input
          {...register(name)}
          {...props}
          className={`${styles.field} ${hasError ? styles.fieldError : ''}`}
          placeholder="+996 XXX XXX XXX"
          onFocus={e => {
            if (!e.target.value) e.target.value = '+996 ';
          }}
          onInput={e => {
            let value = e.target.value;
            if (value.startsWith('+996')) {
              const after = value.substring(4).replace(/[^0-9]/g, '');
              e.target.value = '+996' + (after ? ' ' + after : '');
            }
          }}
        />
        {hasError && <span className={styles.error}>{errors[name]?.message}</span>}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <input
        {...register(name)}
        {...props}
        className={`${styles.field} ${hasError ? styles.fieldError : ''}`}
      />
      {hasError && <span className={styles.error}>{errors[name]?.message}</span>}
    </div>
  );
}
