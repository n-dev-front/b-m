import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';

// Отправить SMS код подтверждения
export const sendSmsCodeThunk = createAsyncThunk(
  'sms/sendCode',
  async (phone, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/sms/send', { phone });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка отправки SMS кода');
    }
  },
);

// Подтвердить код и зарегистрировать пользователя
export const verifySmsCodeThunk = createAsyncThunk(
  'sms/verifyCode',
  async ({ phone, code, name, password }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/sms/verify', {
        phone,
        code,
        name,
        password,
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка верификации кода');
    }
  },
);

// Только проверить код (без регистрации)
export const checkSmsCodeThunk = createAsyncThunk(
  'sms/checkCode',
  async ({ phone, code }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/sms/verify-code', { phone, code });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка проверки кода');
    }
  },
);

// Подтвердить код и обновить пароль
export const updatePasswordWithSmsThunk = createAsyncThunk(
  'sms/updatePassword',
  async ({ phone, code, password }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/sms/update-password', {
        phone,
        code,
        password,
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления пароля');
    }
  },
);
