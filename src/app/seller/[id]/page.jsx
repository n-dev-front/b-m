import SellerProductsPage from '@/components/seller/SellerProducts/SellerProductsPage';

export default async function SellerProductsRoute({ params }) {
  const { id } = await params;
  return <SellerProductsPage sellerId={id} />;
}
