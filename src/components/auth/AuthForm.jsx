'use client';

import { useState } from 'react';

import { Button } from '@/components/ui';

import styles from './Auth.module.scss';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function AuthForm({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);

  return (
    <div className={styles.auth}>
      <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
      {mode === 'login' ? <LoginForm /> : <RegisterForm />}

      <Button
        type="button"
        variant="secondary"
        size="small"
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        className={styles.switchMode}
      >
        {mode === 'login' ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войти'}
      </Button>
    </div>
  );
}
