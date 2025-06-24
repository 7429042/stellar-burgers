import userReducer, { clearError } from '../reducers/user.slice';
import { createTestStore, getState, dispatchAndGetState } from './test-utils';

describe('userSlice', () => {
  let store: any;

  beforeEach(() => {
    store = createTestStore(userReducer);
  });

  it('начальное состояние', () => {
    expect(getState(store)).toEqual({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      orders: [],
      ordersLoading: false
    });
  });

  describe('loginUser', () => {
    it('pending состояние входа', () => {
      const action = { type: 'user/login/pending' };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('успешный вход пользователя', () => {
      const mockUser = {
        email: 'test@example.com',
        name: 'Test User'
      };

      const action = {
        type: 'user/login/fulfilled',
        payload: mockUser
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('ошибка входа пользователя', () => {
      const action = {
        type: 'user/login/rejected',
        error: { message: 'Неправильный email или пароль' }
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Неправильный email или пароль');
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('registerUser', () => {
    it('pending состояние регистрации', () => {
      const action = { type: 'user/register/pending' };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('успешная регистрация пользователя', () => {
      const mockUser = {
        email: 'newuser@example.com',
        name: 'New User'
      };

      const action = {
        type: 'user/register/fulfilled',
        payload: mockUser
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('ошибка регистрации пользователя', () => {
      const action = {
        type: 'user/register/rejected',
        error: { message: 'Пользователь с таким email уже существует' }
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Пользователь с таким email уже существует');
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('logoutUser', () => {
    it('успешный выход пользователя', () => {
      // Сначала авторизуем пользователя
      const loginAction = {
        type: 'user/login/fulfilled',
        payload: { email: 'test@example.com', name: 'Test User' }
      };
      store.dispatch(loginAction);

      let state = getState(store);
      expect(state.user).not.toBeNull();
      expect(state.isAuthenticated).toBe(true);

      // Выходим
      const logoutAction = {
        type: 'user/logout/fulfilled'
      };
      state = dispatchAndGetState(store, logoutAction);

      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.orders).toEqual([]);
    });
  });

  describe('checkUserAuth', () => {
    it('pending состояние проверки авторизации', () => {
      const action = { type: 'user/checkAuth/pending' };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(true);
    });

    it('успешная проверка авторизации', () => {
      const mockUser = {
        email: 'current@example.com',
        name: 'Current User'
      };

      const action = {
        type: 'user/checkAuth/fulfilled',
        payload: mockUser
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('ошибка проверки авторизации', () => {
      const action = {
        type: 'user/checkAuth/rejected',
        error: {}
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('updateUser', () => {
    it('pending состояние обновления', () => {
      const action = { type: 'user/update/pending' };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('успешное обновление данных пользователя', () => {
      // Сначала авторизуем пользователя
      const loginAction = {
        type: 'user/login/fulfilled',
        payload: { email: 'old@example.com', name: 'Old Name' }
      };
      store.dispatch(loginAction);

      const updatedUser = {
        email: 'updated@example.com',
        name: 'Updated Name'
      };

      const action = {
        type: 'user/update/fulfilled',
        payload: updatedUser
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.user).toEqual(updatedUser);
    });

    it('ошибка обновления данных пользователя', () => {
      const action = {
        type: 'user/update/rejected',
        error: { message: 'Ошибка обновления профиля' }
      };
      const state = dispatchAndGetState(store, action);

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Ошибка обновления профиля');
    });
  });

  describe('getUserOrders', () => {
    it('pending состояние загрузки заказов', () => {
      const action = { type: 'user/getOrders/pending' };
      const state = dispatchAndGetState(store, action);

      expect(state.ordersLoading).toBe(true);
    });

    it('успешная загрузка заказов пользователя', () => {
      const mockOrders = [
        {
          _id: '1',
          ingredients: ['ing1', 'ing2'],
          status: 'done',
          name: 'Заказ 1',
          createdAt: '2024-01-01T10:00:00.000Z',
          updatedAt: '2024-01-01T10:00:00.000Z',
          number: 1001
        },
        {
          _id: '2',
          ingredients: ['ing3', 'ing4'],
          status: 'pending',
          name: 'Заказ 2',
          createdAt: '2024-01-02T10:00:00.000Z',
          updatedAt: '2024-01-02T10:00:00.000Z',
          number: 1002
        }
      ];

      const action = {
        type: 'user/getOrders/fulfilled',
        payload: mockOrders
      };
      const state = dispatchAndGetState(store, action);

      expect(state.ordersLoading).toBe(false);
      expect(state.orders).toEqual(mockOrders);
      expect(state.orders).toHaveLength(2);
    });

    it('ошибка загрузки заказов пользователя', () => {
      const action = {
        type: 'user/getOrders/rejected',
        error: { message: 'Ошибка загрузки заказов' }
      };
      const state = dispatchAndGetState(store, action);

      expect(state.ordersLoading).toBe(false);
      expect(state.error).toBe('Ошибка загрузки заказов');
    });
  });

  describe('clearError action', () => {
    it('очистка ошибки', () => {
      // Устанавливаем ошибку
      const errorAction = {
        type: 'user/login/rejected',
        error: { message: 'Ошибка входа' }
      };
      store.dispatch(errorAction);

      let state = getState(store);
      expect(state.error).toBe('Ошибка входа');

      // Очищаем ошибку
      const clearAction = clearError();
      state = dispatchAndGetState(store, clearAction);
      expect(state.error).toBeNull();
    });
  });

  it('сброс ошибки при новом pending запросе', () => {
    // Устанавливаем ошибку
    const errorAction = {
      type: 'user/login/rejected',
      error: { message: 'Ошибка входа' }
    };
    store.dispatch(errorAction);

    let state = getState(store);
    expect(state.error).toBe('Ошибка входа');

    // Начинаем новый запрос
    const pendingAction = { type: 'user/login/pending' };
    state = dispatchAndGetState(store, pendingAction);
    expect(state.error).toBeNull();
    expect(state.isLoading).toBe(true);
  });

  it('множественные операции с пользователем', () => {
    // Регистрация
    const registerAction = {
      type: 'user/register/fulfilled',
      payload: { email: 'test@example.com', name: 'Test User' }
    };
    let state = dispatchAndGetState(store, registerAction);

    expect(state.user).toEqual({
      email: 'test@example.com',
      name: 'Test User'
    });
    expect(state.isAuthenticated).toBe(true);

    // Обновление
    const updateAction = {
      type: 'user/update/fulfilled',
      payload: { email: 'test@example.com', name: 'Updated User' }
    };
    state = dispatchAndGetState(store, updateAction);

    expect(state.user).toEqual({
      email: 'test@example.com',
      name: 'Updated User'
    });

    // Выход
    const logoutAction = {
      type: 'user/logout/fulfilled'
    };
    state = dispatchAndGetState(store, logoutAction);

    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.orders).toEqual([]);
  });

  it('проверка состояния isAuthenticated', () => {
    const initialState = getState(store);
    expect(initialState.isAuthenticated).toBe(false);

    // После успешного логина isAuthenticated должен стать true
    const loginAction = {
      type: 'user/login/fulfilled',
      payload: { email: 'test@test.com', name: 'Test' }
    };
    let state = dispatchAndGetState(store, loginAction);
    expect(state.isAuthenticated).toBe(true);

    // После ошибки checkUserAuth isAuthenticated должен стать false
    const errorAction = {
      type: 'user/checkAuth/rejected',
      error: {}
    };
    state = dispatchAndGetState(store, errorAction);
    expect(state.isAuthenticated).toBe(false);

    // После логаута isAuthenticated должен стать false
    store.dispatch(loginAction); // снова логинимся
    const logoutAction = {
      type: 'user/logout/fulfilled'
    };
    state = dispatchAndGetState(store, logoutAction);
    expect(state.isAuthenticated).toBe(false);
  });

  it('состояние загрузки корректно изменяется', () => {
    // Pending - isLoading = true
    const pendingAction = { type: 'user/login/pending' };
    let state = dispatchAndGetState(store, pendingAction);
    expect(state.isLoading).toBe(true);

    // Fulfilled - isLoading = false
    const fulfilledAction = {
      type: 'user/login/fulfilled',
      payload: { email: 'test@test.com', name: 'Test' }
    };
    state = dispatchAndGetState(store, fulfilledAction);
    expect(state.isLoading).toBe(false);

    // Rejected - isLoading = false
    const rejectedAction = {
      type: 'user/login/rejected',
      error: { message: 'error' }
    };
    state = dispatchAndGetState(store, rejectedAction);
    expect(state.isLoading).toBe(false);
  });

  it('ordersLoading работает независимо от isLoading', () => {
    // Запускаем загрузку профиля и заказов одновременно
    const userPendingAction = { type: 'user/update/pending' };
    const ordersPendingAction = { type: 'user/getOrders/pending' };

    store.dispatch(userPendingAction);
    let state = dispatchAndGetState(store, ordersPendingAction);

    expect(state.isLoading).toBe(true);
    expect(state.ordersLoading).toBe(true);

    // Завершаем загрузку профиля, но заказы еще грузятся
    const userFulfilledAction = {
      type: 'user/update/fulfilled',
      payload: { email: 'test@test.com', name: 'Test' }
    };
    state = dispatchAndGetState(store, userFulfilledAction);

    expect(state.isLoading).toBe(false);
    expect(state.ordersLoading).toBe(true);

    // Завершаем загрузку заказов
    const ordersFulfilledAction = {
      type: 'user/getOrders/fulfilled',
      payload: []
    };
    state = dispatchAndGetState(store, ordersFulfilledAction);

    expect(state.isLoading).toBe(false);
    expect(state.ordersLoading).toBe(false);
  });

  it('обработка ошибок без message', () => {
    // Проверяем fallback для ошибок без message
    const actions = [
      { type: 'user/login/rejected', error: {} },
      { type: 'user/register/rejected', error: {} },
      { type: 'user/update/rejected', error: {} },
      { type: 'user/getOrders/rejected', error: {} }
    ];

    actions.forEach((action) => {
      const state = dispatchAndGetState(store, action);
      // Ошибка должна быть установлена (либо из ERROR_MESSAGES, либо undefined)
      expect(state.error).toBeDefined();
    });
  });
});
