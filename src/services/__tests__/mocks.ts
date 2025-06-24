import { TIngredient, TOrder, TUser } from '@utils-types';

// Создание моков
export const mockIngredient = (id: string): TIngredient => ({
  _id: id,
  name: `Ингредиент ${id}`,
  type: 'main',
  proteins: 10,
  fat: 5,
  carbohydrates: 15,
  calories: 100,
  price: 50,
  image: 'test.jpg',
  image_large: 'test_large.jpg',
  image_mobile: 'test_mobile.jpg'
});

export const mockBun = (id: string): TIngredient => ({
  ...mockIngredient(id),
  name: `Булка ${id}`,
  type: 'bun',
  price: 100
});

export const mockOrder = (id: string, status = 'done'): TOrder => ({
  _id: id,
  ingredients: [`ing${id}1`, `ing${id}2`],
  status: status as any,
  name: `Бургер ${id}`,
  createdAt: '2024-01-01T10:00:00.000Z',
  updatedAt: '2024-01-01T10:00:00.000Z',
  number: parseInt(id) + 1000
});

export const mockUser: TUser = {
  email: 'test@test.com',
  name: 'Тест Юзер'
};

// Готовые наборы данных
export const mockIngredients = [
  mockIngredient('1'),
  mockIngredient('2'),
  mockBun('bun1')
];

export const mockOrders = [
  mockOrder('1', 'done'),
  mockOrder('2', 'pending'),
  mockOrder('3', 'created')
];

// Async action моки
export const mockAsyncActions = (name: string) => ({
  pending: { type: `${name}/pending` },
  fulfilled: { type: `${name}/fulfilled` },
  rejected: { type: `${name}/rejected` }
});

// Правильные имена thunks для тестов (соответствуют фактическим названиям)
export const THUNK_NAMES = {
  // Ingredients thunks
  FETCH_INGREDIENTS: 'ingredients/fetchIngredients',
  GET_INGREDIENTS: 'ingredients/getIngredients',

  // Feed thunks
  GET_FEED_ORDERS: 'feed/getFeedOrders',

  // Order thunks
  SEND_ORDER: 'order/sendOrder',

  // User thunks (исправленные названия)
  LOGIN_USER: 'user/login',
  LOGOUT_USER: 'user/logout',
  REGISTER_USER: 'user/register',
  CHECK_USER_AUTH: 'user/checkAuth',
  UPDATE_USER: 'user/update',
  GET_USER_ORDERS: 'user/getOrders'
};

// Дополнительные моки для различных типов ингредиентов
export const mockSauce = (id: string): TIngredient => ({
  ...mockIngredient(id),
  name: `Соус ${id}`,
  type: 'sauce',
  price: 30
});

export const mockMain = (id: string): TIngredient => ({
  ...mockIngredient(id),
  name: `Начинка ${id}`,
  type: 'main',
  price: 80
});

// Мок для полного набора ингредиентов
export const mockFullIngredientSet = [
  mockBun('bun1'),
  mockBun('bun2'),
  mockMain('main1'),
  mockMain('main2'),
  mockMain('main3'),
  mockSauce('sauce1'),
  mockSauce('sauce2')
];

// Мок для response от API
export const mockApiResponse = <T>(data: T, success = true) => ({
  success,
  ...data
});

// Мок для ошибки API
export const mockApiError = (message: string) => ({
  success: false,
  message
});

// Мок для response авторизации
export const mockAuthResponse = (user: TUser) => ({
  success: true,
  user,
  accessToken: 'Bearer test-access-token',
  refreshToken: 'test-refresh-token'
});

// Мок для response заказа
export const mockOrderResponse = (name: string, number: number) => ({
  success: true,
  name,
  order: { number }
});

// Мок для response списка ингредиентов
export const mockIngredientsResponse = (ingredients: TIngredient[]) => ({
  success: true,
  data: ingredients
});

// Мок для response ленты заказов
export const mockFeedResponse = (
  orders: TOrder[],
  total = 100,
  totalToday = 10
) => ({
  success: true,
  orders,
  total,
  totalToday
});
