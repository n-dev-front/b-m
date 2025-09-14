'use client';

import React from 'react';

import Image from 'next/image';

import styles from './CategoryItem.module.scss';

export default function CategoryItem({ item, isActive, onPress }) {
  return (
    <button
      className={`${styles.categoryItem} ${isActive ? styles.active : ''}`}
      onClick={() => onPress(item.id, item.name)}
    >
      {item.image && (
        <div className={styles.categoryImage}>
          <Image src={item.image} alt={item.name} width={40} height={40} className={styles.image} />
        </div>
      )}
      <span className={styles.categoryName}>{item.name}</span>
      {item.children && item.children.length > 0 && <span className={styles.arrow}>›</span>}
    </button>
  );
}
