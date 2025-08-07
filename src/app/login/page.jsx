import LoginForm from '@/components/auth/LoginForm';

import styles from './login.module.scss';

export default function LoginPage() {
  return (
    <div className={`${styles.container} login-page`}>
      <LoginForm />
    </div>
  );
}
