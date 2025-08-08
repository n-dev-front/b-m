import { createAsyncThunk } from '@reduxjs/toolkit';

import { axiosInstance } from '@/config/AxiosInstance';

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (body, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/register', body);

      return {
        token: data?.token || null,
        user: data?.user || null,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка регистрации');
    }
  },
);

export const loginThunk = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.post('/login', body);
    console.log(data);
    // return {
    //   token,
    //   userId,
    //   message,
    //   role,
    // };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Ошибка входа');
  }
});
