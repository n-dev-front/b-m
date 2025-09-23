import {
  createBuyerRequestThunk,
  getBuyerRequestsThunk,
  getSellerRequestsThunk,
  getBuyerRequestByIdThunk,
  deleteBuyerRequestThunk,
  updateBuyerRequestStatusThunk,
  addProductToBuyerRequestThunk,
  updateProductInBuyerRequestThunk,
  deleteProductFromBuyerRequestThunk,
} from '@/store/thunks/buyerRequestThunks';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  list: [],
  sellerList: [],
  current: null,
  isLoading: false,
  error: null,
};

const buyerRequestSlice = createSlice({
  name: 'buyerRequest',
  initialState,
  reducers: {
    resetBuyerRequests: () => initialState,
  },
  extraReducers: builder => {
    builder
      .addCase(createBuyerRequestThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBuyerRequestThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        if (payload) state.list.unshift(payload);
      })
      .addCase(createBuyerRequestThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      })

      .addCase(getBuyerRequestsThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getBuyerRequestsThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.list = Array.isArray(payload?.list) ? payload.list : [];
      })
      .addCase(getBuyerRequestsThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      })

      .addCase(getSellerRequestsThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSellerRequestsThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.sellerList = Array.isArray(payload?.list) ? payload.list : [];
      })
      .addCase(getSellerRequestsThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      })

      .addCase(getBuyerRequestByIdThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getBuyerRequestByIdThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.current = payload || null;
      })
      .addCase(getBuyerRequestByIdThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      })

      .addCase(deleteBuyerRequestThunk.fulfilled, (state, { payload }) => {
        state.list = state.list.filter(r => r.id !== payload?.id);
        if (state.current?.id === payload?.id) state.current = null;
      })

      .addCase(updateBuyerRequestStatusThunk.fulfilled, (state, { payload }) => {
        const { id, status } = payload || {};
        const target =
          state.list.find(r => r.id === id) || (state.current?.id === id ? state.current : null);
        if (target) target.status = status;
      })

      .addCase(addProductToBuyerRequestThunk.fulfilled, (state, { payload }) => {
        const { requestId, product } = payload || {};
        const target =
          state.list.find(r => r.id === requestId) ||
          (state.current?.id === requestId ? state.current : null);
        if (target) {
          target.products = Array.isArray(target.products) ? target.products : [];
          target.products.push(product);
        }
      })

      .addCase(updateProductInBuyerRequestThunk.fulfilled, (state, { payload }) => {
        const { requestId, productId, product } = payload || {};
        const target =
          state.list.find(r => r.id === requestId) ||
          (state.current?.id === requestId ? state.current : null);
        if (target && Array.isArray(target.products)) {
          const i = target.products.findIndex(p => p.id === productId);
          if (i !== -1) target.products[i] = product;
        }
      })

      .addCase(deleteProductFromBuyerRequestThunk.fulfilled, (state, { payload }) => {
        const { requestId, productId } = payload || {};
        const target =
          state.list.find(r => r.id === requestId) ||
          (state.current?.id === requestId ? state.current : null);
        if (target && Array.isArray(target.products)) {
          target.products = target.products.filter(p => p.id !== productId);
        }
      });
  },
});

export const { resetBuyerRequests } = buyerRequestSlice.actions;
export default buyerRequestSlice;
