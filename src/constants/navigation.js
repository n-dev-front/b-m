// Оптимизированные константы для навигации
export const NAVIGATION_CONFIG = {
  // Время задержек (в миллисекундах)
  DELAYS: {
    SKELETON: 50, // Задержка скелетона
    LOADING: 100, // Задержка загрузки
    TRANSITION: 250, // Задержка анимации
    API_CALL: 200, // Задержка API вызова
  },

  // Настройки prefetch
  PREFETCH: {
    ENABLED: true,
    PRIORITY: 'high',
  },

  // Настройки скролла
  SCROLL: {
    BEHAVIOR: 'smooth',
    OFFSET: 0,
  },

  // Настройки мобильной навигации
  MOBILE: {
    BREAKPOINT: 1023,
    SIDEBAR_DELAY: 100,
  },
};

// Оптимизированные маршруты с prefetch
export const OPTIMIZED_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  FAVORITES: '/favorites',
  ORDERS: '/orders',
  SUPPORT: '/support',
  APPLICATION: '/application',
  PRODUCT: id => `/product/${id}`,
  CATEGORY: name => `/category/${name.toLowerCase().replace(/\s+/g, '-')}`,
};

// Настройки для быстрой навигации
export const FAST_NAVIGATION = {
  // Использовать replace вместо push для быстрых переходов
  USE_REPLACE: true,

  // Отключать скролл для быстрых переходов
  DISABLE_SCROLL: true,

  // Предзагружать критические страницы
  PRELOAD_CRITICAL: ['/', '/login', '/register', '/profile'],
};
