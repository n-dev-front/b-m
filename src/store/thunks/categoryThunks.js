import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';

// Получить список категорий
export const getCategoriesThunk = createAsyncThunk(
  'categories/getCategories',
  async ({ parentId = null } = {}, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/categories', { parentId });
      // Добавляем флаг isRoot для корневых категорий
      return data.map(category => ({
        ...category,
        isRoot: parentId === null,
      }));
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения категорий');
    }
  },
);

// Получить категорию по ID
export const getCategoryByIdThunk = createAsyncThunk(
  'categories/getCategoryById',
  async (categoryId, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/category/${categoryId}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения категории');
    }
  },
);
