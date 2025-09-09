'use client';

import { useMemo, useState, useEffect, useCallback, useRef } from 'react';

import { Loader, Modal, ModalProduct, ProductCard, ProductCardSkeleton } from '@/components/ui';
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

  const {
    current,
    similar,
    fetchProductById,
    fetchSimilarProducts,
    loadMoreSimilar,
    byCategory,
    fetchProductsByCategory,
  } = useProducts();

  const { user: authUser, isAuth } = useSelector(state => state.auth);

  // refs для предотвращения повторных вызовов и отслеживания смены товара
  const prevProductIdRef = useRef(null);
  const fetchedSimilarForRef = useRef(null); // для какого productId уже запрашивали similar
  const fetchedCategoryForRef = useRef({ productId: null, categoryId: null }); // контроль фолбэка

  useEffect(() => {
    // Ничего без id
    if (!productId) return;

    // 1) Определяем kind / kindId
    let kind = 'visitor';
    let kindId = null;
    try {
      if (isAuth && authUser?.id) {
        kind = 'user';
        kindId = authUser.id;
      } else {
        kindId = localStorage.getItem('visitorId');
        if (!kindId) {
          kindId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          localStorage.setItem('visitorId', kindId);
        }
      }
    } catch {
      // на всякий случай, если localStorage недоступен
      kindId = kindId || `visitor_${Date.now()}`;
    }

    // 2) Если товара нет или открыт другой товар — грузим и выходим
    const currentProduct = current.product;
    const numericId = Number(productId);

    if (!currentProduct || currentProduct.id !== numericId) {
      fetchProductById({ productId: numericId, kind, kindId });
      // сбрасываем служебные флаги под новый товар
      fetchedSimilarForRef.current = null;
      fetchedCategoryForRef.current = { productId: null, categoryId: null };
      return;
    }

    // 3) Если товар сменился (по сравнению с предыдущим рендером) — сброс изображения и проверка избранного
    if (prevProductIdRef.current !== currentProduct.id) {
      prevProductIdRef.current = currentProduct.id;
      setActiveImageIdx(0);

      // Проверяем избранное для текущего товара
      try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        setIsFavorite(favorites.some(fav => fav.id === currentProduct.id));
      } catch {
        setIsFavorite(false);
      }
    }

    // 4) Загружаем похожие товары (один раз на текущий productId)
    if (fetchedSimilarForRef.current !== currentProduct.id) {
      fetchSimilarProducts({
        productId: currentProduct.id,
        kind,
        kindId,
        page: 1,
        limit: 8,
      });
      fetchedSimilarForRef.current = currentProduct.id;
    }

    // 5) Фолбэк по категории:
    //    - если similar пустой ИЛИ заранее хотим подгрузить "эту же категорию"
    //    - не дергаем повторно для тех же productId+categoryId
    const categoryId = currentProduct.categoryId || null;
    const needCategoryFallback = Array.isArray(similar.products) && similar.products.length === 0;

    const sameCategoryAlreadyLoaded =
      byCategory.products.length > 0 && byCategory.categoryId === categoryId;

    const alreadyAskedForThisPair =
      fetchedCategoryForRef.current.productId === currentProduct.id &&
      fetchedCategoryForRef.current.categoryId === categoryId;

    if (
      categoryId &&
      (needCategoryFallback || !sameCategoryAlreadyLoaded) &&
      !alreadyAskedForThisPair
    ) {
      fetchProductsByCategory({ categoryId, page: 1, limit: 12 });
      fetchedCategoryForRef.current = { productId: currentProduct.id, categoryId };
    }
  }, [
    productId,
    isAuth,
    authUser?.id,
    current.product,
    similar.products, // нужен, чтобы отработал фолбэк при пустых похожих
    byCategory.categoryId,
    byCategory.products.length,
    fetchProductById,
    fetchSimilarProducts,
    fetchProductsByCategory,
  ]);

  const toggleFavorite = useCallback(() => {
    const product = current.product;
    if (!product) return;
    try {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      if (isFavorite) {
        const newFavorites = favorites.filter(fav => fav.id !== product.id);
        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(false);
      } else {
        const newFavorites = [...favorites, product];
        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(true);
      }
      window.dispatchEvent(new Event('favoritesUpdated'));
    } catch {
      // игнорируем ошибки localStorage
    }
  }, [current.product, isFavorite]);

  const handleLeaveApplication = useCallback(() => setShowModal(true), []);
  const handleConfirmApplication = useCallback(() => {
    const product = current.product;
    if (!product) return;
    setShowModal(false);
    router.push(`/application?productId=${product.id}`, { scroll: false });
  }, [router, current.product]);
  const handleCancelApplication = useCallback(() => setShowModal(false), []);

  // Показываем загрузку
  if (current.isLoading) {
    return <Loader />;
  }

  // Ошибка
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

  const product = current.product;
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
                      el.scrollTo({ left: i * slideWidth });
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
                Опт:&nbsp;<b>{Number(wholesalePrice).toLocaleString()} сом</b>&nbsp;от{' '}
                {Number(wholesaleMinQty)} шт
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

      {/* Описание — макет */}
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

            // Фолбэк по категории
            const fallbackCategory =
              byCategory && Array.isArray(byCategory.products)
                ? byCategory.products.filter(
                    p =>
                      p.id !== product.id &&
                      ((currentCategoryId != null && p.categoryId === currentCategoryId) ||
                        currentCategoryId == null),
                  )
                : [];

            const items = primary.length > 0 ? primary : fallbackCategory;

            if (items.length > 0) {
              return items
                .slice(0, 8)
                .map((it, idx) => <ProductCard key={`${it.id}-${idx}`} product={it} />);
            }

            if (!similar.isLoading) {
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
