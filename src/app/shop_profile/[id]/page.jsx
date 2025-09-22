// SERVER COMPONENT (no "use client")

import ShopProfilePage from '@/components/shopProfile/ShopProfilePage';

export default async function Page({ params }) {
  // params.id: "me" | "123"
  return <ShopProfilePage routeId={params?.id} />;
}
