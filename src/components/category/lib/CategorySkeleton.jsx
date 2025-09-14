'use client';

import React from 'react';

import styles from './CategorySkeleton.module.scss';

export default function SkeletonShimmer({ style, width }) {
  return <div className={styles.skeleton} style={{ ...style, width }} />;
}
