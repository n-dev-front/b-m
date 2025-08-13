'use client';

import { useMemo, useState, useEffect } from 'react';

import { Modal, ModalProduct } from '@/components/ui';
import { fakeProducts } from '@/utils/fakeProducts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaTelegramPlane, FaTimes } from 'react-icons/fa';
import { IoHeartOutline, IoHeart } from 'react-icons/io5';

import styles from './ProductDetails.module.scss';

// мок-данные

export default function ProductDetails({ productId }) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const product = useMemo(() => {
    const idNum = Number(productId);
    return fakeProducts.find(p => Number(p.id) === idNum);
  }, [productId]);

  // Проверяем, есть ли товар в избранном при загрузке
  useEffect(() => {
    if (product) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      setIsFavorite(favorites.some(fav => fav.id === product.id));
    }
  }, [product]);

  // Функция для добавления/удаления из избранного
  const toggleFavorite = () => {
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
  };

  // Функция для открытия модалки заявки
  const handleLeaveApplication = () => {
    setShowModal(true);
  };

  // Функция для подтверждения заявки
  const handleConfirmApplication = () => {
    setShowModal(false);
    // Перенаправляем на страницу заявки
    router.push(`/application?productId=${product.id}`);
  };

  // Функция для отмены заявки
  const handleCancelApplication = () => {
    setShowModal(false);
  };

  if (!product) {
    return (
      <section className={styles.page}>
        <div className={styles.notFound}>
          <h1>Товар не найден</h1>
          <p>Возможно, он был удалён или ещё не добавлен.</p>
          <Link href="/" className={styles.backBtn}>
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

  const mainImage = images[0];

  return (
    <section className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>›</span>
        <Link href={`/?category=${encodeURIComponent(category || 'Все')}`}>
          {category || 'Категория'}
        </Link>
        <span>›</span>
        <span className={styles.current}>{name}</span>
      </nav>

      <div className={styles.card}>
        {/* Галерея */}
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            {mainImage && (
              <Image
                src={mainImage}
                alt={name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            )}
          </div>

          {images.length > 1 && (
            <div className={styles.thumbs}>
              {images.slice(0, 6).map((src, i) => (
                <div key={`${src}-${i}`} className={styles.thumb}>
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
