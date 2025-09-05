import { Suspense } from 'react';

import ApplicationCartClient from '@/components/application/ApplicationCartClient';

import styles from './application.module.scss';

export default async function ApplicationPage({ searchParams }) {
  const params = await searchParams;
  const productId = params?.productId;

  return (
    <div className={styles.container}>
      <Suspense
        fallback={
          <div className={styles.skeleton}>
            <div className={styles.skeletonCard}></div>
            <div className={styles.skeletonRow}></div>
            <div className={styles.skeletonRow}></div>
          </div>
        }
      >
        <ApplicationCartClient productId={productId} />
      </Suspense>
    </div>
  );
}
