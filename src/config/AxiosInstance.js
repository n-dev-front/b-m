import axios from 'axios';

import { toast } from 'react-hot-toast';

export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use(config => {
  const token = typeof window !== 'undefined' && localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  res => res,
  err => {
    const { response } = err;
    if (!response) {
      toast.error('Нет связи с сервером');
      return Promise.reject(err);
    }
    if ([401, 403].includes(response.status)) {
      toast('Сессия истекла', { icon: '⚠️' });
      localStorage.removeItem('token');
      if (typeof window !== 'undefined') window.location.href = '/login'; // useRouter здесь нельзя
    } else {
      toast.error(response.data?.message || 'Ошибка');
    }
    return Promise.reject(err);
  },
);
