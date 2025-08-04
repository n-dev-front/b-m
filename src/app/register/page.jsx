import AuthForm from '@/components/AuthForm';

import ClientLayout from '../client-layout/layout';

export default function RegisterPage() {
  return (
    <ClientLayout>
      <AuthForm defaultMode="register" />
    </ClientLayout>
  );
}
