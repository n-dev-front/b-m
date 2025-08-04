'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { initAuth } from '@/store/registerSlice/registerSlice';

export const useAuthInit = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Инициализируем аутентификацию при загрузке приложения
    dispatch(initAuth());
  }, [dispatch]);
};
