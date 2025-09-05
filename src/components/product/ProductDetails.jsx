'use client';

import { useMemo, useState, useEffect, useCallback, useRef } from 'react';

import { Modal, ModalProduct, ProductCard, ProductCardSkeleton } from '@/components/ui';
import { useProducts } from '@/hooks/useProducts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaTelegramPlane, FaTimes } from 'react-icons/fa';
import { IoHeartOutline, IoHeart } from 'react-icons/io5';
import { useSelector } from 'react-redux';

import styles from './ProductDetails.module.scss';

export default function ProductDetails({ productId }) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const sliderRef = useRef(null);

  // Используем хук для работы с продуктами
  const {
    current,
    similar,
    fetchProductById,
    fetchSimilarProducts,
    loadMoreSimilar,
    byCategory,
    fetchProductsByCategory,
  } = useProducts();

  // Получаем данные пользователя для API
  const { user: authUser, isAuth } = useSelector(state => state.auth);

  // ЕДИНСТВЕННЫЙ useEffect для загрузки товара, похожих и фолбэков
  useEffect(() => {
    if (!productId) return;

    // 1) Определяем user/visitor
    let kind = 'visitor';
    let kindId = localStorage.getItem('visitorId');
    if (isAuth && authUser?.id) {
      kind = 'user';
      kindId = authUser.id;
    } else if (!kindId) {
      kindId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('visitorId', kindId);
    }

    // 2) Загружаем продукт, если ещё не загружен или открылся другой продукт
    if (!current.product || current.product.id !== Number(productId)) {
      fetchProductById({ productId, kind, kindId });
      return; // подождём загрузки продукта, следующий запуск эффекта обработает остальное
    }

    // Сброс активной картинки при смене товара
    setActiveImageIdx(0);

    // 3) Загружаем похожие для текущего товара
    fetchSimilarProducts({ productId, kind, kindId, page: 1, limit: 8 });

    // 4) Фолбэк: та же категория
    const categoryId = current.product.categoryId || null;
    if (categoryId && (byCategory.products.length === 0 || byCategory.categoryId !== categoryId)) {
      fetchProductsByCategory({ categoryId, page: 1, limit: 12 });
    }
  }, [
    productId,
    isAuth,
    authUser?.id,
    current.product,
    byCategory.categoryId,
    byCategory.products,
    fetchProductById,
    fetchSimilarProducts,
    fetchProductsByCategory,
  ]);

  // Фолбэк: если с бэка пришло 0 похожих товаров, подгружаем товары этой же категории
  useEffect(() => {
    if (current.product && Array.isArray(similar.products) && similar.products.length === 0) {
      const categoryId = current.product.categoryId || null;
      if (categoryId) {
        // если в сторах нет нужной категории или она не совпадает — запрашиваем
        if (byCategory.products.length === 0 || byCategory.categoryId !== categoryId) {
          fetchProductsByCategory({ categoryId, page: 1, limit: 12 });
        }
      }
    }
  }, [
    current.product,
    similar.products,
    byCategory.products.length,
    byCategory.categoryId,
    fetchProductsByCategory,
  ]);

  // Убираем показ рекомендованных в блоке "Похожие товары", только та же категория

  const product = current.product;

  // Проверяем, есть ли товар в избранном при загрузке
  useEffect(() => {
    if (product) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      setIsFavorite(favorites.some(fav => fav.id === product.id));
    }
  }, [product]);

  // Оптимизируем функции с useCallback
  const toggleFavorite = useCallback(() => {
    if (!product) return;

    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

    if (isFavorite) {
      // Удаляем из избранного
      const newFavorites = favorites.filter(fav => fav.id !== product.id);
      localStorage.setItem('favorites', JSON.stringify(newFavorites));
      setIsFavorite(false);
    } else {
      // Добавляем в избранное
      const newFavorites = [...favorites, product];
      localStorage.setItem('favorites', JSON.stringify(newFavorites));
      setIsFavorite(true);
    }

    // Уведомляем другие компоненты об изменении избранного
    window.dispatchEvent(new Event('favoritesUpdated'));
  }, [product, isFavorite]);

  // Функция для открытия модалки заявки
  const handleLeaveApplication = useCallback(() => {
    setShowModal(true);
  }, []);

  // Функция для подтверждения заявки
  const handleConfirmApplication = useCallback(() => {
    setShowModal(false);
    // Перенаправляем на страницу заявки
    router.push(`/application?productId=${product.id}`, { scroll: false });
  }, [router, product]);

  // Функция для отмены заявки
  const handleCancelApplication = useCallback(() => {
    setShowModal(false);
  }, []);

  // Показываем загрузку
  if (current.isLoading) {
    return (
      <section className={styles.page}>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner}></div>
          <p>Загружаем товар...</p>
        </div>
      </section>
    );
  }

  // Показываем ошибку
  if (current.error) {
    return (
      <section className={styles.page}>
        <div className={styles.notFound}>
          <h1>Ошибка загрузки</h1>
          <p>
            {current.error.includes('404') || current.error.includes('не найден')
              ? 'Товар не найден. Возможно, он был удален или еще не добавлен.'
              : current.error}
          </p>
          <Link href="/" className={styles.backBtn} prefetch={true}>
            На главную
          </Link>
        </div>
      </section>
    );
  }

  // Показываем "не найдено"
  if (!product) {
    return (
      <section className={styles.page}>
        <div className={styles.notFound}>
          <h1>Товар не найден</h1>
          <p>Возможно, он был удалён или ещё не добавлен.</p>
          <Link href="/" className={styles.backBtn} prefetch={true}>
            На главную
          </Link>
        </div>
      </section>
    );
  }

  const {
    name,
    images = [],
    unitPrice,
    wholesalePrice,
    wholesaleMinQty,
    wholesaleOnly,
    ownerName,
    category,
  } = product;

  const mainImage = images[activeImageIdx] || images[0];

  return (
    <section className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
        <Link href="/" prefetch={true}>
          Главная
        </Link>
        <span>›</span>
        <Link href={`/?category=${encodeURIComponent(category || 'Все')}`} prefetch={true}>
          {category || 'Категория'}
        </Link>
        <span>›</span>
        <span className={styles.current}>{name}</span>
      </nav>

      <div className={styles.card}>
        {/* Галерея */}
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            <div
              className={styles.slider}
              ref={sliderRef}
              onScroll={e => {
                const slider = e.target;
                const slideWidth = slider.clientWidth;
                const scrollLeft = slider.scrollLeft;
                const newActiveIndex = Math.round(scrollLeft / slideWidth);
                if (newActiveIndex !== activeImageIdx) {
                  setActiveImageIdx(newActiveIndex);
                }
              }}
            >
              {(images.length ? images : [mainImage]).map((src, idx) => (
                <div key={`${src}-${idx}`} className={styles.slide}>
                  {src && (
                    <Image
                      src={src}
                      alt={`${name} — фото ${idx + 1}`}
                      fill
                      sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 480px"
                      priority={idx === 0}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      quality={70}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {images.length > 1 && (
            <div className={styles.thumbs}>
              {images.slice(0, 6).map((src, i) => (
                <div
                  key={`${src}-${i}`}
                  className={`${styles.thumb} ${activeImageIdx === i ? styles.active : ''}`}
                  onClick={() => {
                    setActiveImageIdx(i);
                    const el = sliderRef.current;
                    if (el) {
                      const slideWidth = el.clientWidth;
                      el.scrollTo({ left: i * slideWidth }); // мгновенно, без плавности
                    }
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveImageIdx(i);
                      const el = sliderRef.current;
                      if (el) {
                        const slideWidth = el.clientWidth;
                        el.scrollTo({ left: i * slideWidth });
                      }
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Показать фото ${i + 1}`}
                >
                  <Image src={src} alt={`${name} — фото ${i + 1}`} fill sizes="96px" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Информация */}
        <div className={styles.info}>
          <h1 className={styles.title}>{name}</h1>

          <div className={styles.badges}>
            {wholesaleOnly && <span className={styles.badgeWarn}>Только оптом</span>}
            {category && <span className={styles.badge}>{category}</span>}
          </div>

          <div className={styles.prices}>
            <div className={styles.priceNow}>{Number(unitPrice).toLocaleString()} сом</div>
            {wholesalePrice && (
              <div className={styles.wholesale}>
                Опт:&nbsp;
                <b>{Number(wholesalePrice).toLocaleString()} сом</b>
                &nbsp;от {Number(wholesaleMinQty)} шт
              </div>
            )}
          </div>

          <div className={styles.seller}>
            <div className={styles.sellerLabel}>Продавец</div>
            <div className={styles.sellerName}>{ownerName || 'Не указан'}</div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.contactBtn} onClick={handleLeaveApplication}>
              Оставить заявку
            </button>
            <button
              type="button"
              className={`${styles.favoriteBtn} ${isFavorite ? styles.active : ''}`}
              onClick={toggleFavorite}
              aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
            >
              {isFavorite ? <IoHeart size={22} /> : <IoHeartOutline size={22} />}
            </button>
          </div>

          <div className={styles.meta}>
            <div>
              <span>Артикул:</span> {product.id}
            </div>
            <div>
              <span>Наличие:</span> В наличии
            </div>
            <div>
              <span>Доставка:</span> По городу и регионам
            </div>
            <div>
              <span>Оплата:</span> Наличными / Перевод
            </div>
          </div>
        </div>
      </div>

      {/* Описание — макет (потом возьмём с бэка) */}
      <div className={styles.descBlock}>
        <h2>Описание</h2>
        <p>
          Крутой товар, который подойдёт для повседневного использования. Здесь будет реальное
          описание из бэка. Пока это статичный текст для макета страницы.
        </p>
        <ul>
          <li>Качественные материалы</li>
          <li>Быстрая доставка</li>
          <li>Поддержка оптовых закупок</li>
        </ul>
      </div>

      {/* Похожие товары */}
      <div className={styles.similarProducts}>
        <h2>Похожие товары</h2>
        <div className={styles.similarGrid}>
          {(() => {
            const primary = Array.isArray(similar.products) ? similar.products : [];

            // Текущая категория
            const currentCategoryId = product.categoryId ?? null;
            const currentCategoryName = (
              typeof product.category === 'string' ? product.category : ''
            )?.toLowerCase();

            // Падение на категорию из стора — строго та же categoryId
            const fallbackCategory = (byCategory.products || []).filter(
              p =>
                p.id !== product.id &&
                ((currentCategoryId != null && p.categoryId === currentCategoryId) ||
                  currentCategoryId == null),
            );

            const items = primary.length > 0 ? primary : fallbackCategory;

            if (items.length > 0) {
              return items
                .slice(0, 8)
                .map((it, idx) => <ProductCard key={`${it.id}-${idx}`} product={it} />);
            }
            // Если загрузки нет и ничего не нашли — показываем пустое состояние вместо бесконечного скелетона
            const isLoadingSomething = similar.isLoading;
            if (!isLoadingSomething) {
              return (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#6b7280' }}>
                  Нет похожих товаров
                </div>
              );
            }
            return Array.from({ length: 4 }).map((_, idx) => (
              <ProductCardSkeleton key={`similar-skeleton-${idx}`} />
            ));
          })()}
        </div>

        {similar.products.length > 0 && similar.hasMore && (
          <div className={styles.loadMoreContainer}>
            <button
              className={styles.loadMoreButton}
              onClick={loadMoreSimilar}
              disabled={similar.isLoading}
            >
              {similar.isLoading ? 'Загрузка...' : 'Показать еще похожих товаров'}
            </button>
          </div>
        )}
      </div>

      {/* Скелетоны для похожих товаров во время загрузки */}
      {similar.isLoading && similar.products.length === 0 && (
        <div className={styles.similarProducts}>
          <h2>Похожие товары</h2>
          <div className={styles.similarGrid}>
            {Array.from({ length: 4 }).map((_, idx) => (
              <ProductCardSkeleton key={`similar-skeleton-${idx}`} />
            ))}
          </div>
        </div>
      )}

      {/* Модалка подтверждения заявки */}
      <Modal
        isOpen={showModal}
        onClose={handleCancelApplication}
        title="Оставить заявку"
        confirmText="Да"
        cancelText="Нет"
        onConfirm={handleConfirmApplication}
        confirmIcon={<FaTelegramPlane size={16} />}
        cancelIcon={<FaTimes size={16} />}
        size="medium"
      >
        <p>Вы хотите купить этот товар?</p>
        <ModalProduct product={product} />
      </Modal>
    </section>
  );
}
