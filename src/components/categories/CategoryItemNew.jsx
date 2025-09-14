import React from 'react';

import styles from './CategoryItemNew.module.scss';

const CategoryItemNew = ({ item, isActive, onPress }) => (
  <div className={`${styles.item} ${isActive ? styles.activeItem : ''}`}>
    <button onClick={onPress} className={styles.button}>
      <span className={styles.itemText}>{item.name}</span>
    </button>
  </div>
);

export default CategoryItemNew;
