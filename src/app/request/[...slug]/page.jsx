import RequestView from '@/components/request/RequestView';

export default function RequestSlugPage({ params }) {
  const { slug = [] } = params || {};
  const id = Array.isArray(slug) ? slug[0] : slug;
  return <RequestView requestId={id} />;
}
