import RegisterForm from '@/components/auth/RegisterForm';

import styles from './register.module.scss';

export default function RegisterPage() {
  return (
    <div className={`${styles.container} register-page`}>
      <RegisterForm />
      здесь вы можете зарегистрироваться
    </div>
  );
}
