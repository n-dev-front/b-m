import AuthForm from '@/components/AuthForm';

import ClientLayout from '../client-layout/layout';

export default function LoginPage() {
  return (
    <ClientLayout>
      <AuthForm defaultMode="login" />
    </ClientLayout>
  );
}
