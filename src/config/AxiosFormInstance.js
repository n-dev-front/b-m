import axios from 'axios';

import { toast } from 'react-hot-toast';

const axiosInstanceFormData = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// Функция для получения токена из Redux store
let getToken = () => null;
let logout = () => {};

// Функция для установки токена и logout функции
export const setFormAuthConfig = (tokenGetter, logoutFn) => {
  getToken = tokenGetter;
  logout = logoutFn;
};

axiosInstanceFormData.interceptors.request.use(config => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstanceFormData.interceptors.response.use(
  res => res,
  error => {
    const { response, config } = error;
    if (!response) {
      toast.error('Нет связи с сервером');
      return Promise.reject(error);
    }

    const { status, data } = response;

    if (status === 401 || status === 403) {
      // Проверяем, является ли это запросом на вход или регистрацию
      const isAuthRequest = config.url?.includes('/login') || config.url?.includes('/register');

      if (isAuthRequest) {
        // Для ошибок входа/регистрации просто возвращаем ошибку без logout
        return Promise.reject(error);
      } else {
        // Для других запросов выполняем logout при 401/403
        toast('Сессия истекла. Войдите снова', { icon: '⚠️' });
        logout();
        if (typeof window !== 'undefined') window.location.href = '/register';
      }
    } else {
      toast.error(data?.message || 'Ошибка запроса');
    }

    return Promise.reject(error);
  },
);

export default axiosInstanceFormData;
