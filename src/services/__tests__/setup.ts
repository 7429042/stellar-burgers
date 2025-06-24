import '@testing-library/jest-dom';

// Мок для helpers модуля
jest.mock('../utils/helpers', () => ({
  handleAsyncState: {
    pending: (state: any) => {
      state.loading = true;
      state.error = null;
    },
    rejected: (state: any, action: any) => {
      state.loading = false;
      state.error = action.error?.message || 'Произошла ошибка';
    }
  },
  categorizeIngredients: (ingredients: any[]) => ({
    buns: ingredients.filter((item) => item.type === 'bun'),
    mains: ingredients.filter((item) => item.type === 'main'),
    sauces: ingredients.filter((item) => item.type === 'sauce')
  }),
  filterOrdersByStatus: (orders: any[]) => ({
    pendingOrders: orders.filter(
      (order) => order.status === 'pending' || order.status === 'created'
    ),
    doneOrders: orders.filter((order) => order.status === 'done')
  }),
  setAuthTokens: jest.fn(),
  clearAuthTokens: jest.fn()
}));

// Мок для cookie утилит
jest.mock('../../utils/cookie', () => ({
  setCookie: jest.fn(),
  getCookie: jest.fn(),
  deleteCookie: jest.fn()
}));

// Мок для API
jest.mock('@api', () => ({
  loginUserApi: jest.fn(),
  registerUserApi: jest.fn(),
  logoutApi: jest.fn(),
  getUserApi: jest.fn(),
  updateUserApi: jest.fn(),
  getIngredientsApi: jest.fn(),
  getOrdersApi: jest.fn(),
  getFeedsApi: jest.fn(),
  orderBurgerApi: jest.fn(),
  getOrderByNumberApi: jest.fn()
}));

// localStorage мок
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn(() => null),
    setItem: jest.fn(() => null),
    removeItem: jest.fn(() => null),
    clear: jest.fn(() => null)
  },
  writable: true
});

// WebSocket мок
// global.WebSocket = jest.fn(() => ({
//   close: jest.fn(),
//   send: jest.fn(),
//   addEventListener: jest.fn(),
//   removeEventListener: jest.fn(),
//   readyState: 1
// })) as any;
