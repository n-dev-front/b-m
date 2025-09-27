import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';

// Создать заявку
export const createBuyerRequestThunk = createAsyncThunk(
  'buyerRequest/create',
  async (payload, { rejectWithValue }) => {
    try {
      console.log('Отправляем запрос на создание заявки:', payload);
      const { data } = await axiosInstance.post('/buyer-request', payload);
      console.log('Ответ сервера:', data);
      return data;
    } catch (err) {
      console.error('Ошибка создания заявки:', err);
      console.error('Детали ошибки:', err.response?.data);
      return rejectWithValue(err.response?.data?.message || 'Ошибка создания заявки');
    }
  },
);

// Универсальный парсер списка из различных форматов ответа бэкенда
const extractList = data => {
  // Возможные варианты: {requests: [...]}, {data: [...]}, {data: {data: [...]}}
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.requests)) return data.requests;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.data)) return data.data.data;
  // Иногда бэкенд кладет список под items/results
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

// Получить заявки покупателя
export const getBuyerRequestsThunk = createAsyncThunk(
  'buyerRequest/getBuyer',
  async ({ offset = 0, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
      const { data } = await axiosInstance.get(`/buyer-request/buyer?${params.toString()}`);
      return { list: extractList(data), offset, limit };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения заявок покупателя');
    }
  },
);

// Получить заявки продавца
export const getSellerRequestsThunk = createAsyncThunk(
  'buyerRequest/getSeller',
  async ({ offset = 0, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
      const { data } = await axiosInstance.get(`/buyer-request/seller?${params.toString()}`);
      return { list: extractList(data), offset, limit };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения заявок продавца');
    }
  },
);

// Получить заявку по id
export const getBuyerRequestByIdThunk = createAsyncThunk(
  'buyerRequest/getById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/buyer-request/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения заявки');
    }
  },
);

// Удалить заявку
export const deleteBuyerRequestThunk = createAsyncThunk(
  'buyerRequest/delete',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.delete(`/buyer-request/${id}`);
      return { id, data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка удаления заявки');
    }
  },
);

// Обновить статус заявки
export const updateBuyerRequestStatusThunk = createAsyncThunk(
  'buyerRequest/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(`/buyer-request/${id}/status`, { status });
      return { id, status: data?.status ?? status };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления статуса');
    }
  },
);

// Добавить товар в заявку
export const addProductToBuyerRequestThunk = createAsyncThunk(
  'buyerRequest/addProduct',
  async ({ requestId, product }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(`/buyer-request/${requestId}/product`, product);
      return { requestId, product: data?.product || product };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка добавления товара в заявку');
    }
  },
);

// Обновить товар в заявке
export const updateProductInBuyerRequestThunk = createAsyncThunk(
  'buyerRequest/updateProduct',
  async ({ requestId, productId, product }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(
        `/buyer-request/${requestId}/product/${productId}`,
        product,
      );
      return { requestId, productId, product: data?.product || product };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления товара в заявке');
    }
  },
);

// Удалить товар из заявки
export const deleteProductFromBuyerRequestThunk = createAsyncThunk(
  'buyerRequest/deleteProduct',
  async ({ requestId, productId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.delete(
        `/buyer-request/${requestId}/product/${productId}`,
      );
      return { requestId, productId, data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка удаления товара из заявки');
    }
  },
);
