import ProductDetails from '@/components/product/ProductDetails';

export default function ProductPage({ params }) {
  return <ProductDetails productId={params.id} />;
}
