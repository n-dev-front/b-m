import axios from 'axios';
import router from 'next/router';
import { toast } from 'react-toastify';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

axiosInstance.interceptors.request.use(config => {
  const token = typeof window !== 'undefined' && localStorage.setItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  res => res,
  error => {
    const { response } = error;
    if (!response) {
      toast.error('Нет связи с сервером');
      return Promise.reject(error);
    }

    const { status, data } = response;

    if (status === 401 || status === 403) {
      toast.warn('Сессия истекла. Войдите снова');
      localStorage.removeItem('accessToken');
      router.push('/login');
    } else {
      toast.error(data?.message || 'Ошибка запроса');
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
