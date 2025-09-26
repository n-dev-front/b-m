import { useCallback } from 'react';

import {
  setPage as setSubsPage,
  setLimit as setSubsLimit,
} from '@/store/subscriptionsSlice/subscriptionsSlice';
import {
  toggleSubscribeThunk,
  getSubscribersThunk,
  getSubscriptionsThunk,
} from '@/store/thunks/productThunks';
import { useDispatch, useSelector } from 'react-redux';

export const useSubscriptions = () => {
  const dispatch = useDispatch();
  const subs = useSelector(state => state.subscriptions);

  const toggleSubscribe = useCallback(
    userId => dispatch(toggleSubscribeThunk({ userId })),
    [dispatch],
  );

  const loadSubscribers = useCallback(
    ({ userId, offset = 0, limit = 10 }) => {
      dispatch(setSubsPage({ offset }));
      dispatch(setSubsLimit({ limit }));
      return dispatch(getSubscribersThunk({ userId, offset, limit }));
    },
    [dispatch],
  );

  const loadSubscriptions = useCallback(
    ({ userId, offset = 0, limit = 10 }) => {
      dispatch(setSubsPage({ offset }));
      dispatch(setSubsLimit({ limit }));
      return dispatch(getSubscriptionsThunk({ userId, offset, limit }));
    },
    [dispatch],
  );

  return {
    ...subs,
    toggleSubscribe,
    loadSubscribers,
    loadSubscriptions,
  };
};
