import ProductCard from '@/components/ui/card/ProductCard';
import { fakeProducts } from '@/utils/fakeProducts';

import styles from './HomePage.module.scss';

const HomePage = () => {
  return (
    <div className={styles.grid}>
      {fakeProducts.map((product, idx) => (
        <ProductCard key={`${product.id}-${idx}`} product={product} />
      ))}
    </div>
  );
};

export default HomePage;
