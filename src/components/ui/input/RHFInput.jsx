'use client';

import { forwardRef } from 'react';

import { useFormContext } from 'react-hook-form';

import styles from './Input.module.scss';

function mergeRefs(...refs) {
  return el => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') ref(el);
      else ref.current = el;
    }
  };
}

const RHFInput = forwardRef(({ name, ...props }, ref) => {
  const context = useFormContext();
  if (!context) {
    console.error(`RHFInput with name "${name}" must be used within a FormProvider.`);
    return null;
  }

  const {
    register,
    formState: { errors },
    clearErrors,
  } = context;
  const hasError = !!errors[name];

  // достаём ref отдельно, чтобы потом смержить
  const { ref: rhfRef, ...reg } = register(name, {
    onBlur: () => clearErrors(name),
    ...(name === 'phone'
      ? {
          onChange: e => {
            let value = e.target.value;
            if (value.startsWith('+996')) {
              const after = value.substring(4).replace(/[^0-9]/g, '');
              let formatted = '+996';
              if (after.length > 0) {
                formatted += ' ' + after.substring(0, 3);
                if (after.length > 3) {
                  formatted += ' ' + after.substring(3, 6);
                  if (after.length > 6) {
                    formatted += ' ' + after.substring(6, 9);
                  }
                }
              }
              e.target.value = formatted;
            }
          },
        }
      : {}),
  });

  const commonProps = {
    ...reg, // сначала поля RHF
    ...props, // потом твои пропсы
    ref: mergeRefs(rhfRef, ref), // объединяем ref'ы
    className: `${styles.field} ${hasError ? styles.fieldError : ''}`,
  };

  // спец-логика для телефона
  if (name === 'phone') {
    return (
      <div className={styles.wrapper}>
        <input
          {...commonProps}
          type="tel"
          placeholder="+996 XXX XXX XXX"
          autoComplete="tel"
          inputMode="numeric"
          onFocus={e => {
            if (!e.currentTarget.value) e.currentTarget.value = '+996 ';
          }}
        />
        {hasError && (
          <span className={styles.error}>
            {errors[name]?.message?.includes('Invalid input')
              ? 'Поле обязательно для заполнения'
              : errors[name]?.message || 'Ошибка валидации'}
          </span>
        )}
      </div>
    );
  }

  // обычный инпут
  return (
    <div className={styles.wrapper}>
      <input
        {...commonProps}
        autoComplete={props.type === 'password' ? 'current-password' : 'on'}
      />
      {hasError && (
        <span className={styles.error}>
          {errors[name]?.message?.includes('Invalid input')
            ? 'Поле обязательно для заполнения'
            : errors[name]?.message || 'Ошибка валидации'}
        </span>
      )}
    </div>
  );
});

RHFInput.displayName = 'RHFInput';
export default RHFInput;
