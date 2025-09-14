import axios from 'axios';

import { toast } from 'react-hot-toast';

export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Функция для получения токена из Redux store
let getToken = () => null;
let logout = () => {};
console.log(process.env.NEXT_PUBLIC_API_URL);
// Функция для установки токена и logout функции
export const setAuthConfig = (tokenGetter, logoutFn) => {
  getToken = tokenGetter;
  logout = logoutFn;
};

axiosInstance.interceptors.request.use(config => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  res => res,
  err => {
    const { response, config } = err;

    if (!response) {
      toast.error('Нет связи с сервером');
      return Promise.reject(err);
    }

    // Не выполняем logout и редирект для ошибок входа/регистрации
    if ([401, 403].includes(response.status)) {
      // Проверяем, является ли это запросом на вход или регистрацию
      const isAuthRequest = config.url?.includes('/login') || config.url?.includes('/register');
      // Проверяем, является ли это запросом к API продавцов
      const isSellersRequest = config.url?.includes('/sellers');

      if (isAuthRequest) {
        // Для ошибок входа/регистрации просто возвращаем ошибку без logout
        return Promise.reject(err);
      } else if (isSellersRequest) {
        // Для API продавцов показываем ошибку, но не делаем logout
        toast.error('Нет доступа к списку продавцов');
        return Promise.reject(err);
      } else {
        // Для других запросов выполняем logout при 401/403
        toast('Сессия истекла', { icon: '⚠️' });
        logout();
        if (typeof window !== 'undefined') window.location.href = '/register';
      }
    } else {
      toast.error(response.data?.message || 'Ошибка');
    }

    return Promise.reject(err);
  },
);
