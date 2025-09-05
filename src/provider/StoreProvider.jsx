'use client';
import { useEffect, useRef } from 'react';

import { setFormAuthConfig } from '@/config/AxiosFormInstance';
import { setAuthConfig } from '@/config/AxiosInstance';
import { logout } from '@/store/registerSlice/registerSlice';
import { persistor, store } from '@/store/store';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

// Компонент для инициализации состояния аутентификации
function AuthInitializer({ children }) {
  const dispatch = useDispatch();
  const { token } = useSelector(state => state.auth);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !isInitialized.current) {
      const oldToken = localStorage.getItem('token');
      const user = localStorage.getItem('user');

      // Если есть данные в localStorage, но нет в Redux store,
      // то очищаем localStorage (redux-persist будет восстановить состояние)
      if (oldToken && user) {
        // Очищаем старые данные localStorage, так как используем redux-persist
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }

      isInitialized.current = true;
    }
  }, [dispatch]);

  useEffect(() => {
    // Настраиваем AxiosInstance для получения токена из Redux store
    setAuthConfig(
      () => token, // функция для получения токена
      () => {
        // Добавляем проверку, чтобы не делать logout, если токен уже отсутствует
        if (token) {
          dispatch(logout());
        }
      }, // функция для выхода
    );

    // Настраиваем AxiosFormInstance для получения токена из Redux store
    setFormAuthConfig(
      () => token, // функция для получения токена
      () => {
        // Добавляем проверку, чтобы не делать logout, если токен уже отсутствует
        if (token) {
          dispatch(logout());
        }
      }, // функция для выхода
    );
  }, [dispatch, token]);

  return children;
}

export const Providers = ({ children }) => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AuthInitializer>
          <div style={{ width: '100%', maxWidth: '87.5rem', margin: '0 auto' }}>{children}</div>
        </AuthInitializer>
      </PersistGate>
    </Provider>
  );
};
