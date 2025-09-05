import {
  clearSellerData,
  clearSellerStats,
  clearSubscribers,
  clearSubscriptions,
} from '@/store/sellerSlice/sellerSlice';
import {
  becomeSellerThunk,
  getSellerByIdThunk,
  getSellerPublicProfileThunk,
  updateSellerProfileThunk,
  updateSellerPhotoThunk,
  getSellerStatsThunk,
  getSubscribersThunk,
  loadMoreSubscribersThunk,
  getSubscriptionsThunk,
  loadMoreSubscriptionsThunk,
} from '@/store/thunks/sellerThunks';
import { useSelector, useDispatch } from 'react-redux';

export const useSeller = () => {
  const dispatch = useDispatch();
  const sellerState = useSelector(state => state.seller);

  // Стать продавцом
  const becomeSeller = sellerData => {
    return dispatch(becomeSellerThunk(sellerData));
  };

  // Получить данные продавца по ID
  const getSellerById = sellerId => {
    return dispatch(getSellerByIdThunk({ sellerId }));
  };

  // Получить публичный профиль продавца
  const getSellerPublicProfile = sellerId => {
    return dispatch(getSellerPublicProfileThunk(sellerId));
  };

  // Обновить профиль продавца
  const updateSellerProfile = (id, sellerData) => {
    return dispatch(updateSellerProfileThunk({ id, sellerData }));
  };

  // Обновить фото профиля продавца
  const updateSellerPhoto = profilePhoto => {
    return dispatch(updateSellerPhotoThunk({ profilePhoto }));
  };

  // Получить статистику продавца
  const getSellerStats = sellerId => {
    return dispatch(getSellerStatsThunk({ sellerId }));
  };

  // Получить подписчиков продавца
  const getSubscribers = (sellerId, page = 1, limit = 20) => {
    return dispatch(getSubscribersThunk({ sellerId, page, limit }));
  };

  // Загрузить еще подписчиков
  const loadMoreSubscribers = sellerId => {
    const nextPage = sellerState.subscribersPage + 1;
    return dispatch(loadMoreSubscribersThunk({ sellerId, page: nextPage }));
  };

  // Получить подписки продавца
  const getSubscriptions = (sellerId, page = 1, limit = 20) => {
    return dispatch(getSubscriptionsThunk({ sellerId, page, limit }));
  };

  // Загрузить еще подписок
  const loadMoreSubscriptions = sellerId => {
    const nextPage = sellerState.subscriptionsPage + 1;
    return dispatch(loadMoreSubscriptionsThunk({ sellerId, page: nextPage }));
  };

  // Очистить данные
  const clearData = () => {
    dispatch(clearSellerData());
  };

  const clearStats = () => {
    dispatch(clearSellerStats());
  };

  const clearSubscribersData = () => {
    dispatch(clearSubscribers());
  };

  const clearSubscriptionsData = () => {
    dispatch(clearSubscriptions());
  };

  return {
    // Состояние
    sellerState,

    // Действия
    becomeSeller,
    getSellerById,
    getSellerPublicProfile,
    updateSellerProfile,
    updateSellerPhoto,
    getSellerStats,
    getSubscribers,
    loadMoreSubscribers,
    getSubscriptions,
    loadMoreSubscriptions,

    // Очистка
    clearData,
    clearStats,
    clearSubscribersData,
    clearSubscriptionsData,
  };
};
