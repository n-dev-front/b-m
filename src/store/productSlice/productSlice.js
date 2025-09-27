import {
  getRecommendedProductsThunk,
  getAllProductsThunk,
  getProductByIdThunk,
  getProductsByCategoryThunk,
  searchProductsThunk,
  getSimilarProductsThunk,
  getSellerProductsThunk,
  getMyProductsThunk,
  getProductWithInterestThunk,
  createProductThunk,
  updateProductThunk,
  deleteProductThunk,
  toggleProductBlockThunk,
  getProductOwnerThunk,
} from '@/store/thunks/productThunks';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Рекомендованные продукты
  recommended: {
    products: [],
    isLoading: false,
    error: null,
    page: 1,
    limit: 20,
    hasMore: true,
  },

  // Все продукты
  all: {
    products: [],
    isLoading: false,
    error: null,
    page: 1,
    limit: 20,
    hasMore: true,
    category: null,
    search: '',
  },

  // Продукты по категории
  byCategory: {
    products: [],
    isLoading: false,
    error: null,
    page: 1,
    limit: 20,
    hasMore: true,
    categoryId: null,
    empty: false,
  },

  // Отдельный продукт
  current: {
    product: null,
    isLoading: false,
    error: null,
  },

  // Поиск продуктов
  search: {
    products: [],
    isLoading: false,
    error: null,
    query: '',
    page: 1,
    limit: 20,
    hasMore: true,
    totalProducts: 0,
    activeRequestId: null,
  },

  // Похожие продукты
  similar: {
    products: [],
    isLoading: false,
    error: null,
    productId: null,
    page: 1,
    limit: 20,
    hasMore: true,
  },

  // Продукты продавца
  sellerProducts: {
    products: [],
    isLoading: false,
    error: null,
    sellerId: null,
    page: 1,
    limit: 20,
    hasMore: true,
  },

  // Мои продукты (для продавца)
  myProducts: {
    products: [],
    isLoading: false,
    error: null,
    page: 1,
    limit: 20,
    hasMore: true,
  },

  // Товары продавца по sellerId
  productOwner: {
    products: [],
    isLoading: false,
    error: null,
    sellerId: null,
    page: 1,
    limit: 20,
    hasMore: true,
  },

  // Операции с продуктами
  operations: {
    create: {
      isLoading: false,
      error: null,
      success: false,
    },
    update: {
      isLoading: false,
      error: null,
      success: false,
    },
    delete: {
      isLoading: false,
      error: null,
      success: false,
    },
    toggleBlock: {
      isLoading: false,
      error: null,
      success: false,
    },
  },
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // Сброс ошибок
    clearErrors: state => {
      state.recommended.error = null;
      state.all.error = null;
      state.byCategory.error = null;
      state.current.error = null;
      state.search.error = null;
      state.similar.error = null;
      state.sellerProducts.error = null;
      state.myProducts.error = null;
      state.productOwner.error = null;
      state.operations.create.error = null;
      state.operations.update.error = null;
      state.operations.delete.error = null;
      state.operations.toggleBlock.error = null;
    },

    // Сброс текущего продукта
    clearCurrentProduct: state => {
      state.current.product = null;
      state.current.error = null;
    },

    // Сброс поиска
    clearSearch: state => {
      state.all.search = '';
      state.all.products = [];
      state.all.page = 1;
      state.all.hasMore = true;
      state.search.query = '';
      state.search.products = [];
      state.search.page = 1;
      state.search.hasMore = true;
    },

    // Сброс категории
    clearCategory: state => {
      state.byCategory.products = [];
      state.byCategory.page = 1;
      state.byCategory.hasMore = true;
      state.byCategory.categoryId = null;
    },

    // Установка страницы для пагинации
    setPage: (state, action) => {
      const { type, page } = action.payload;
      if (type === 'recommended') {
        state.recommended.page = page;
      } else if (type === 'all') {
        state.all.page = page;
      } else if (type === 'byCategory') {
        state.byCategory.page = page;
      } else if (type === 'search') {
        state.search.page = page;
      } else if (type === 'similar') {
        state.similar.page = page;
      } else if (type === 'sellerProducts') {
        state.sellerProducts.page = page;
      } else if (type === 'myProducts') {
        state.myProducts.page = page;
      } else if (type === 'productOwner') {
        state.productOwner.page = page;
      }
    },

    // Установка лимита для пагинации
    setLimit: (state, action) => {
      const { type, limit } = action.payload;
      if (type === 'recommended') {
        state.recommended.limit = limit;
      } else if (type === 'all') {
        state.all.limit = limit;
      } else if (type === 'byCategory') {
        state.byCategory.limit = limit;
      } else if (type === 'search') {
        state.search.limit = limit;
      } else if (type === 'similar') {
        state.similar.limit = limit;
      } else if (type === 'sellerProducts') {
        state.sellerProducts.limit = limit;
      } else if (type === 'myProducts') {
        state.myProducts.limit = limit;
      } else if (type === 'productOwner') {
        state.productOwner.limit = limit;
      }
    },
  },
  extraReducers: builder => {
    builder
      // Обработка рекомендованных продуктов
      .addCase(getRecommendedProductsThunk.pending, state => {
        state.recommended.isLoading = true;
        state.recommended.error = null;
      })
      .addCase(getRecommendedProductsThunk.fulfilled, (state, action) => {
        const { products, page, limit, hasMore } = action.payload;
        state.recommended.isLoading = false;

        // Если это первая страница, заменяем продукты
        if (page === 1) {
          state.recommended.products = products;
        } else {
          // Иначе добавляем к существующим
          state.recommended.products = [...state.recommended.products, ...products];
        }

        state.recommended.page = page;
        state.recommended.limit = limit;
        state.recommended.hasMore = hasMore;
      })
      .addCase(getRecommendedProductsThunk.rejected, (state, action) => {
        state.recommended.isLoading = false;
        state.recommended.error = action.payload;
      })

      // Обработка всех продуктов
      .addCase(getAllProductsThunk.pending, state => {
        state.all.isLoading = true;
        state.all.error = null;
      })
      .addCase(getAllProductsThunk.fulfilled, (state, action) => {
        const { products, page, limit, hasMore } = action.payload;
        state.all.isLoading = false;

        // Если это первая страница, заменяем продукты
        if (page === 1) {
          state.all.products = products;
        } else {
          // Иначе добавляем к существующим
          state.all.products = [...state.all.products, ...products];
        }

        state.all.page = page;
        state.all.limit = limit;
        state.all.hasMore = hasMore;
      })
      .addCase(getAllProductsThunk.rejected, (state, action) => {
        state.all.isLoading = false;
        state.all.error = action.payload;
      })

      // Обработка продукта по ID
      .addCase(getProductByIdThunk.pending, state => {
        state.current.isLoading = true;
        state.current.error = null;
      })
      .addCase(getProductByIdThunk.fulfilled, (state, action) => {
        state.current.isLoading = false;
        state.current.product = action.payload;
      })
      .addCase(getProductByIdThunk.rejected, (state, action) => {
        state.current.isLoading = false;
        state.current.error = action.payload;
      })

      // Обработка продуктов по категории
      .addCase(getProductsByCategoryThunk.pending, state => {
        state.byCategory.isLoading = true;
        state.byCategory.error = null;
      })
      .addCase(getProductsByCategoryThunk.fulfilled, (state, action) => {
        const { products, categoryId, page, limit, hasMore } = action.payload;
        state.byCategory.isLoading = false;

        // Если это первая страница или другая категория, заменяем продукты
        if (page === 1 || state.byCategory.categoryId !== categoryId) {
          state.byCategory.products = products;
        } else {
          // Иначе добавляем к существующим
          state.byCategory.products = [...state.byCategory.products, ...products];
        }

        state.byCategory.categoryId = categoryId;
        state.byCategory.page = page;
        state.byCategory.limit = limit;
        state.byCategory.hasMore = hasMore;
        state.byCategory.empty = page === 1 && Array.isArray(products) && products.length === 0;
      })
      .addCase(getProductsByCategoryThunk.rejected, (state, action) => {
        state.byCategory.isLoading = false;
        state.byCategory.error = action.payload;
      })

      // Обработка поиска продуктов
      .addCase(searchProductsThunk.pending, (state, action) => {
        state.search.isLoading = true;
        state.search.error = null;
        state.search.activeRequestId = action.meta.requestId;
      })
      .addCase(searchProductsThunk.fulfilled, (state, action) => {
        // Игнорируем устаревшие ответы (вышли не последними)
        if (
          state.search.activeRequestId &&
          action.meta.requestId !== state.search.activeRequestId
        ) {
          return;
        }
        const { products, totalProducts, query, page, limit, hasMore } = action.payload;
        state.search.isLoading = false;

        // Если это первая страница или другой запрос, заменяем продукты
        if (page === 1 || state.search.query !== query) {
          state.search.products = products;
        } else {
          // Иначе добавляем к существующим
          state.search.products = [...state.search.products, ...products];
        }

        state.search.query = query;
        state.search.page = page;
        state.search.limit = limit;
        state.search.hasMore = hasMore;
        state.search.totalProducts = totalProducts;
        state.search.activeRequestId = null;
      })
      .addCase(searchProductsThunk.rejected, (state, action) => {
        if (
          state.search.activeRequestId &&
          action.meta.requestId !== state.search.activeRequestId
        ) {
          return;
        }
        state.search.isLoading = false;
        state.search.error = action.payload;
        state.search.activeRequestId = null;
      })

      // Обработка похожих продуктов
      .addCase(getSimilarProductsThunk.pending, state => {
        state.similar.isLoading = true;
        state.similar.error = null;
      })
      .addCase(getSimilarProductsThunk.fulfilled, (state, action) => {
        const { products, productId, page, limit, hasMore } = action.payload;
        state.similar.isLoading = false;

        // Если это первая страница или другой продукт, заменяем продукты
        if (page === 1 || state.similar.productId !== productId) {
          state.similar.products = products;
        } else {
          // Иначе добавляем к существующим
          state.similar.products = [...state.similar.products, ...products];
        }

        state.similar.productId = productId;
        state.similar.page = page;
        state.similar.limit = limit;
        state.similar.hasMore = hasMore;
      })
      .addCase(getSimilarProductsThunk.rejected, (state, action) => {
        state.similar.isLoading = false;
        state.similar.error = action.payload;
      })

      // Обработка продуктов продавца
      .addCase(getSellerProductsThunk.pending, state => {
        state.sellerProducts.isLoading = true;
        state.sellerProducts.error = null;
      })
      .addCase(getSellerProductsThunk.fulfilled, (state, action) => {
        const { products, sellerId, page, limit, hasMore } = action.payload;
        state.sellerProducts.isLoading = false;

        // Если это первая страница или другой продавец, заменяем продукты
        if (page === 1 || state.sellerProducts.sellerId !== sellerId) {
          state.sellerProducts.products = products;
        } else {
          // Иначе добавляем к существующим
          state.sellerProducts.products = [...state.sellerProducts.products, ...products];
        }

        state.sellerProducts.sellerId = sellerId;
        state.sellerProducts.page = page;
        state.sellerProducts.limit = limit;
        state.sellerProducts.hasMore = hasMore;
      })
      .addCase(getSellerProductsThunk.rejected, (state, action) => {
        state.sellerProducts.isLoading = false;
        state.sellerProducts.error = action.payload;
      })

      // Обработка моих продуктов
      .addCase(getMyProductsThunk.pending, state => {
        state.myProducts.isLoading = true;
        state.myProducts.error = null;
      })
      .addCase(getMyProductsThunk.fulfilled, (state, action) => {
        const { products, page, limit, hasMore } = action.payload;
        state.myProducts.isLoading = false;

        // Если это первая страница, заменяем продукты
        if (page === 1) {
          state.myProducts.products = products;
        } else {
          // Иначе добавляем к существующим
          state.myProducts.products = [...state.myProducts.products, ...products];
        }

        state.myProducts.page = page;
        state.myProducts.limit = limit;
        state.myProducts.hasMore = hasMore;
      })
      .addCase(getMyProductsThunk.rejected, (state, action) => {
        state.myProducts.isLoading = false;
        state.myProducts.error = action.payload;
      })

      // Обработка владельца продукта
      .addCase(getProductOwnerThunk.pending, state => {
        state.productOwner.isLoading = true;
        state.productOwner.error = null;
      })
      .addCase(getProductOwnerThunk.fulfilled, (state, action) => {
        const { products, sellerId, page, limit, hasMore } = action.payload;
        state.productOwner.isLoading = false;

        // Если это первая страница или другой продавец, заменяем продукты
        if (page === 1 || state.productOwner.sellerId !== sellerId) {
          state.productOwner.products = products;
        } else {
          // Иначе добавляем к существующим
          state.productOwner.products = [...state.productOwner.products, ...products];
        }

        state.productOwner.sellerId = sellerId;
        state.productOwner.page = page;
        state.productOwner.limit = limit;
        state.productOwner.hasMore = hasMore;
      })
      .addCase(getProductOwnerThunk.rejected, (state, action) => {
        state.productOwner.isLoading = false;
        state.productOwner.error = action.payload;
      })

      // Операции с продуктами
      .addCase(createProductThunk.pending, state => {
        state.operations.create.isLoading = true;
        state.operations.create.error = null;
      })
      .addCase(createProductThunk.fulfilled, state => {
        state.operations.create.isLoading = false;
        state.operations.create.success = true;
      })
      .addCase(createProductThunk.rejected, (state, action) => {
        state.operations.create.isLoading = false;
        state.operations.create.error = action.payload;
      })

      .addCase(updateProductThunk.pending, state => {
        state.operations.update.isLoading = true;
        state.operations.update.error = null;
      })
      .addCase(updateProductThunk.fulfilled, state => {
        state.operations.update.isLoading = false;
        state.operations.update.success = true;
      })
      .addCase(updateProductThunk.rejected, (state, action) => {
        state.operations.update.isLoading = false;
        state.operations.update.error = action.payload;
      })

      .addCase(deleteProductThunk.pending, state => {
        state.operations.delete.isLoading = true;
        state.operations.delete.error = null;
      })
      .addCase(deleteProductThunk.fulfilled, state => {
        state.operations.delete.isLoading = false;
        state.operations.delete.success = true;
      })
      .addCase(deleteProductThunk.rejected, (state, action) => {
        state.operations.delete.isLoading = false;
        state.operations.delete.error = action.payload;
      })

      .addCase(toggleProductBlockThunk.pending, state => {
        state.operations.toggleBlock.isLoading = true;
        state.operations.toggleBlock.error = null;
      })
      .addCase(toggleProductBlockThunk.fulfilled, state => {
        state.operations.toggleBlock.isLoading = false;
        state.operations.toggleBlock.success = true;
      })
      .addCase(toggleProductBlockThunk.rejected, (state, action) => {
        state.operations.toggleBlock.isLoading = false;
        state.operations.toggleBlock.error = action.payload;
      });
  },
});

export const { clearErrors, clearCurrentProduct, clearSearch, clearCategory, setPage, setLimit } =
  productSlice.actions;

export default productSlice;
