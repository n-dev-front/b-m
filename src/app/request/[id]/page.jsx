import RequestView from '@/components/request/RequestView';

export default function RequestPage({ params }) {
  const { id } = params || {};
  return <RequestView requestId={id} />;
}
