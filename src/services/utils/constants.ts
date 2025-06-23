import {
  IngredientsState,
  ConstructorState,
  OrderState,
  UserState,
  FeedState
} from '../types';

export const ERROR_MESSAGES = {
  FETCH_INGREDIENTS: 'Не удалось загрузить ингредиенты',
  SEND_ORDER: 'Не удалось оформить заказ',
  FETCH_FEED: 'Не удалось загрузить ленту заказов',
  AUTH_REQUIRED: 'Для оформления заказа необходимо войти в систему',
  BUN_REQUIRED: 'Необходимо добавить булку',
  LOGIN_ERROR: 'Ошибка входа',
  REGISTER_ERROR: 'Ошибка регистрации',
  UPDATE_ERROR: 'Ошибка обновления профиля',
  ORDERS_ERROR: 'Ошибка загрузки заказов'
} as const;

export const INITIAL_STATES = {
  ingredients: {
    items: [],
    buns: [],
    mains: [],
    sauces: [],
    loading: false,
    error: null,
    currentTab: 'bun'
  } as IngredientsState,

  constructor: {
    bun: null,
    ingredients: []
  } as ConstructorState,

  order: {
    order: null,
    orders: [],
    name: null,
    orderNumber: null,
    loading: false,
    error: null,
    orderModalOpen: false
  } as OrderState,

  user: {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    orders: [],
    ordersLoading: false
  } as UserState,

  feed: {
    orders: [],
    total: 0,
    totalToday: 0,
    loading: false,
    error: null,
    pendingOrders: [],
    doneOrders: []
  } as FeedState
} as const;
