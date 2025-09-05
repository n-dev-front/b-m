import axiosInstanceFormData from '@/config/AxiosFormInstance';
import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';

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
    console.log('LOGIN RESPONSE DATA:', data);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Ошибка входа');
  }
});

export const getUserProfileThunk = createAsyncThunk(
  'profile/getUserProfile',
  async ({ role, id }, { rejectWithValue }) => {
    try {
      let url = '';
      if (role === 'buyer') url = `/buyers/${id}`;
      else if (role === 'seller') url = `/sellers/${id}`;
      else throw new Error('Unknown role');
      const { data } = await axiosInstance.get(url);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения профиля');
    }
  },
);

export const uploadProfilePhotoThunk = createAsyncThunk(
  'profile/uploadPhoto',
  async (file, { rejectWithValue }) => {
    try {
      const fd = new FormData();
      fd.append('images', file); // имя должно совпадать с multer.array('images')
      const { data } = await axiosInstanceFormData.post('/upload', fd);
      return data[0];
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err?.message || 'Ошибка загрузки изображения',
      );
    }
  },
);

export const updateBuyerPhoto = createAsyncThunk('profile/updateBuyerPhoto', async profilePhoto => {
  try {
    const { data } = await axiosInstance.put('/profile-photo', { profilePhoto });
    return data;
  } catch (error) {
    console.log(error);
  }
});

export const updateUserProfilePhotoThunk = createAsyncThunk(
  'profile/updatePhoto',
  async ({ profilePhoto }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put('/profile-photo', { profilePhoto });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления профиля');
    }
  },
);

export const updateBuyerProfileThunk = createAsyncThunk(
  'profile/updateBuyerProfile',
  async ({ id, name, phone, code }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/buyers/${id}`, { name, phone, code });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления профиля');
    }
  },
);

export const updateBuyerNameThunk = createAsyncThunk(
  'profile/updateBuyerName',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/buyers/${id}`, { name });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления имени');
    }
  },
);
