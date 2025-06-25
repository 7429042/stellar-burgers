import '@testing-library/jest-dom';

// Моки для утилит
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
  // Мок для категоризации ингредиентов
  categorizeIngredients: (ingredients: any[]) => ({
    buns: ingredients.filter((item) => item.type === 'bun'),
    mains: ingredients.filter((item) => item.type === 'main'),
    sauces: ingredients.filter((item) => item.type === 'sauce')
  }),
  // Мок для фильтрации заказов по статусам
  filterOrdersByStatus: (orders: any[]) => ({
    pendingOrders: orders.filter(
      (order) => order.status === 'pending' || order.status === 'created'
    ),
    doneOrders: orders.filter((order) => order.status === 'done')
  })
}));

// API моки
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
