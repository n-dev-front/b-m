'use client';

import { useDispatch, useSelector } from 'react-redux';

import { logout } from '@/store/registerSlice/registerSlice';

import DefaultPage from './default';

export default function HomePage() {
  const dispatch = useDispatch();
  const { user, isAuth } = useSelector(state => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  // Если пользователь не авторизован, показываем страницу по умолчанию
  if (!isAuth || !user) {
    return <DefaultPage />;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Добро пожаловать в Bazar Map</h1>

      <div>
        <p>
          Вы вошли как: <strong>{user.email || user.username}</strong>
        </p>
        <p>Это ваша главная страница после успешной авторизации!</p>
        <button
          onClick={handleLogout}
          style={{
            padding: '10px 20px',
            backgroundColor: '#ff4444',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
          }}
        >
          Выйти
        </button>
      </div>
    </div>
  );
}
