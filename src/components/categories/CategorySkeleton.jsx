import React, { useEffect, useRef } from 'react';

import styles from './CategorySkeleton.module.scss';

const CategorySkeleton = ({ style, width = 100, height = 38, borderRadius = 30 }) => {
  const shimmerRef = useRef(null);

  useEffect(() => {
    if (shimmerRef.current) {
      shimmerRef.current.style.animation = 'shimmer 1.3s infinite';
    }
  }, []);

  return (
    <div
      className={styles.skeleton}
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
    >
      <div ref={shimmerRef} className={styles.shimmer} />
    </div>
  );
};

export default CategorySkeleton;
