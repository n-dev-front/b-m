'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useProducts } from '@/hooks/useProduct/useProducts';
import { useSeller } from '@/hooks/useSeller/useSeller';
import { useSubscriptions } from '@/hooks/useSubscriptions/useSubscriptions';
import { useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useSelector } from 'react-redux';

import ContactInfo from './ContactInfo';
import Counters from './Counters';
import Header from './Header';
import ProductList from './ProductList';
import styles from './shopProfile.module.scss';
import Tabs from './Tabs';
import UserList from './UserList';

export default function ShopProfilePage() {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { user: authUser } = useSelector(s => s.auth);

  const sellerId = useMemo(() => {
    if (rawId === 'me') return Number(authUser?.id);
    const n = Number(rawId);
    return Number.isNaN(n) ? undefined : n;
  }, [rawId, authUser?.id]);

  const [activeTab, setActiveTab] = useState('products');
  const [showContacts, setShowContacts] = useState(true);
  const [showMoreContacts, setShowMoreContacts] = useState(false);

  const { sellerProducts, fetchSellerProducts, loadMoreSellerProducts } = useProducts();
  const { sellerState, getSellerById } = useSeller();

  const {
    toggleSubscribe,
    loadSubscribers,
    loadSubscriptions,
    isLoading,
    subscribers,
    subscriptions,
    totalSubscribers,
    totalSubscriptions,
  } = useSubscriptions();

  const initRef = useRef(null);

  useEffect(() => {
    if (!sellerId) return;
    if (initRef.current === sellerId) return;
    initRef.current = sellerId;

    getSellerById(sellerId);
    // Загружаем ВСЕ товары продавца сразу (большой лимит)
    fetchSellerProducts({ sellerId, page: 1, limit: 100 });
    loadSubscribers({ userId: sellerId, offset: 0, limit: 20 });
    loadSubscriptions({ userId: sellerId, offset: 0, limit: 20 });
  }, [sellerId, getSellerById, fetchSellerProducts, loadSubscribers, loadSubscriptions]);

  const meId = Number(authUser?.id);

  const isSubscribedByMe = useMemo(
    () => (Array.isArray(subscribers) ? subscribers.some(u => Number(u.id) === meId) : false),
    [subscribers, meId],
  );

  const onToggleSubscribe = useCallback(async () => {
    if (!sellerId) return;

    // Проверяем, что пользователь не пытается подписаться на самого себя
    if (sellerId === meId) {
      toast.error('Нельзя подписаться на самого себя!');
      return;
    }

    try {
      await toggleSubscribe(sellerId);

      // Показываем уведомление об успешной операции
      if (isSubscribedByMe) {
        toast.success('Вы отписались от продавца');
      } else {
        toast.success('Вы подписались на продавца');
      }

      await Promise.all([
        loadSubscribers({ userId: sellerId, offset: 0, limit: 20 }),
        loadSubscriptions({ userId: sellerId, offset: 0, limit: 20 }),
      ]);
    } catch (error) {
      console.error('Ошибка при подписке/отписке:', error);
      toast.error('Произошла ошибка при подписке/отписке');
    }
  }, [sellerId, meId, isSubscribedByMe, toggleSubscribe, loadSubscribers, loadSubscriptions]);

  const products = Array.isArray(sellerProducts.products) ? sellerProducts.products : [];
  const seller = sellerState?.sellerData || {};

  return (
    <section className={styles.page || ''}>
      <Header
        name={seller.name}
        onToggleSubscribe={onToggleSubscribe}
        isLoading={isLoading}
        isSubscribedByMe={isSubscribedByMe}
        isOwnProfile={sellerId === meId}
      />

      <ContactInfo
        seller={seller}
        showContacts={showContacts}
        showMoreContacts={showMoreContacts}
        setShowContacts={setShowContacts}
        setShowMoreContacts={setShowMoreContacts}
      />

      <Counters
        productsCount={products.length}
        totalSubscribers={totalSubscribers}
        totalSubscriptions={totalSubscriptions}
      />

      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'products' && (
        <ProductList
          products={products}
          sellerProducts={sellerProducts}
          sellerId={sellerId}
          loadMoreSellerProducts={loadMoreSellerProducts}
        />
      )}

      {activeTab === 'subscribers' && (
        <UserList list={subscribers} loading={isLoading} emptyText="Нет подписчиков" />
      )}

      {activeTab === 'subscriptions' && (
        <UserList list={subscriptions} loading={isLoading} emptyText="Нет подписок" />
      )}
    </section>
  );
}
