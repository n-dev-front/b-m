import { toast } from 'react-toastify';

export const toastifyMessage = ({
  message = '',
  status = 'info', // 'success' | 'error' | 'info' | 'warning'
  duration = 3000,
}) => {
  toast[status](message, {
    position: 'top-right',
    autoClose: duration,
    pauseOnHover: true,
    draggable: true,
    theme: 'light',
  });
};
