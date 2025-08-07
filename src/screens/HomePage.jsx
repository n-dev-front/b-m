'use client';

import { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';

import 'react-loading-skeleton/dist/skeleton.css';
import styles from './HomePage.module.scss';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Имитация загрузки данных
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <Skeleton height={40} width={300} className={styles.titleSkeleton} />
          <Skeleton height={200} count={3} className={styles.cardSkeleton} />
          <Skeleton height={100} width="100%" className={styles.mapSkeleton} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Добро пожаловать в Bazar Map</h1>
        <p className={styles.subtitle}>Найдите ближайшие базары и рынки в вашем городе</p>

        <div className={styles.cards}>
          <div className={styles.card}>
            <h3>Поиск базаров</h3>
            <p>Найдите ближайшие базары по вашему местоположению</p>
          </div>

          <div className={styles.card}>
            <h3>Информация о рынках</h3>
            <p>Подробная информация о каждом базаре и рынке</p>
          </div>

          <div className={styles.card}>
            <h3>Отзывы и рейтинги</h3>
            <p>Читайте отзывы и оценивайте базары</p>
          </div>
        </div>

        <div className={styles.mapPlaceholder}>
          <h3>Карта базаров</h3>
          <p>Здесь будет интерактивная карта с базарами</p>
        </div>
      </div>
    </div>
  );
}
