'use client';

import { useState } from 'react';

import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function AuthForm({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);

  return (
    <div>
      <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
      {mode === 'login' ? <LoginForm /> : <RegisterForm />}

      <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войти'}
      </button>
    </div>
  );
}
