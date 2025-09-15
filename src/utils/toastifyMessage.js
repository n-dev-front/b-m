import { toast } from 'react-hot-toast';

export const toastifyMessage = ({
  message = '',
  status = 'info', // 'success' | 'error' | 'info' | 'warning'
  duration = 3000,
}) => {
  const toastOptions = {
    duration: duration,
    position: 'top-right',
  };

  switch (status) {
    case 'success':
      toast.success(message, toastOptions);
      break;
    case 'error':
      toast.error(message, toastOptions);
      break;
    case 'warning':
      toast(message, { ...toastOptions, icon: '⚠️' });
      break;
    case 'info':
      toast(message, { ...toastOptions, icon: 'ℹ️' });
      break;
    default:
      toast(message, toastOptions);
  }
};
