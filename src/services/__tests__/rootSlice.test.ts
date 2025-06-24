import { configureStore } from '@reduxjs/toolkit';
import ingredientsReducer from '../reducers/ingredients.slice';
import constructorReducer, {
  addIngredient
} from '../reducers/constructor.slice';
import userReducer from '../reducers/user.slice';
import orderReducer from '../reducers/order.slice';
import feedReducer from '../reducers/feed.slice';
import { mockIngredients, mockOrders, mockUser } from './mocks';

// Создаем корневой reducer как в реальном приложении
const rootReducer = {
  ingredients: ingredientsReducer,
  burgerConstructor: constructorReducer,
  feed: feedReducer,
  user: userReducer,
  order: orderReducer
};

describe('rootSlice', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({ reducer: rootReducer });
  });

  it('правильная структура начального состояния', () => {
    const state = store.getState();

    expect(state).toHaveProperty('ingredients');
    expect(state).toHaveProperty('burgerConstructor');
    expect(state).toHaveProperty('feed');
    expect(state).toHaveProperty('user');
    expect(state).toHaveProperty('order');
  });

  it('содержит все необходимые slice', () => {
    const state = store.getState();

    // Проверяем что каждый slice инициализирован
    expect(state.ingredients).toBeDefined();
    expect(state.burgerConstructor).toBeDefined();
    expect(state.feed).toBeDefined();
    expect(state.user).toBeDefined();
    expect(state.order).toBeDefined();
  });

  it('начальные состояния slice корректны', () => {
    const state = store.getState();

    // Проверяем базовые поля каждого slice
    expect(Array.isArray(state.ingredients?.items)).toBe(true);
    expect(state.burgerConstructor?.bun).toBeNull();
    expect(Array.isArray(state.burgerConstructor?.ingredients)).toBe(true);
    expect(Array.isArray(state.feed?.orders)).toBe(true);
    expect(state.user?.isAuthenticated).toBe(false);
    expect(state.order?.order).toBeNull();
  });

  it('обрабатывает действия ingredients slice', () => {
    const action = {
      type: 'ingredients/fetchIngredients/fulfilled',
      payload: mockIngredients
    };

    store.dispatch(action);
    const state = store.getState();

    expect(state.ingredients.items).toEqual(mockIngredients);
  });

  it('обрабатывает действия constructor slice', () => {
    // Используем полный объект ингредиента из моков
    store.dispatch(addIngredient(mockIngredients[0]));
    const state = store.getState();

    expect(state.burgerConstructor.ingredients).toHaveLength(1);
  });

  it('обрабатывает действия feed slice', () => {
    const payload = { orders: mockOrders, total: 100, totalToday: 10 };
    const action = { type: 'feed/getFeedOrders/fulfilled', payload };

    store.dispatch(action);
    const state = store.getState();

    expect(state.feed.orders).toEqual(mockOrders);
    expect(state.feed.total).toBe(100);
  });

  it('обрабатывает действия user slice', () => {
    // Используем правильное название thunk из user.thunks.ts
    const action = {
      type: 'user/login/fulfilled',
      payload: mockUser
    };

    store.dispatch(action);
    const state = store.getState();

    expect(state.user.user).toEqual(mockUser);
    expect(state.user.isAuthenticated).toBe(true);
  });

  it('обрабатывает действия order slice', () => {
    const action = { type: 'order/closeOrderModal' };

    store.dispatch(action);
    const state = store.getState();

    expect(state.order.orderModalOpen).toBe(false);
  });

  it('изолирует состояния разных slice', () => {
    const initialState = store.getState();

    // Изменяем ingredients slice
    const action1 = {
      type: 'ingredients/fetchIngredients/fulfilled',
      payload: mockIngredients
    };
    store.dispatch(action1);

    const stateAfter = store.getState();

    // Другие slice не должны измениться
    expect(stateAfter.burgerConstructor).toEqual(
      initialState.burgerConstructor
    );
    expect(stateAfter.feed).toEqual(initialState.feed);
    expect(stateAfter.user).toEqual(initialState.user);
    expect(stateAfter.order).toEqual(initialState.order);

    // А ingredients должен измениться
    expect(stateAfter.ingredients).not.toEqual(initialState.ingredients);
  });

  it('поддерживает сериализацию состояния', () => {
    const state = store.getState();

    expect(() => JSON.stringify(state)).not.toThrow();

    const serialized = JSON.stringify(state);
    const deserialized = JSON.parse(serialized);

    expect(deserialized).toEqual(state);
  });

  it('обрабатывает неизвестные действия без ошибок', () => {
    const unknownAction = { type: 'unknown/action', payload: 'test' };

    expect(() => store.dispatch(unknownAction)).not.toThrow();

    const state = store.getState();
    expect(state).toBeDefined();
  });

  it('поддерживает последовательные действия', () => {
    // Последовательность действий из разных slice
    const actions = [
      {
        type: 'ingredients/fetchIngredients/fulfilled',
        payload: mockIngredients
      },
      addIngredient(mockIngredients[0]), // Используем полный ингредиент из моков
      { type: 'order/closeOrderModal' },
      { type: 'user/clearError' }
    ];

    actions.forEach((action) => {
      expect(() => store.dispatch(action)).not.toThrow();
    });

    const finalState = store.getState();
    expect(finalState).toBeDefined();
    expect(finalState.ingredients.items).toHaveLength(3);
    expect(finalState.burgerConstructor.ingredients).toHaveLength(1);
  });

  it('корректно работает с массивами в состоянии', () => {
    const ingredients = mockIngredients.slice(0, 2); // Берем только первые два

    ingredients.forEach((ingredient) => {
      store.dispatch(addIngredient(ingredient)); // Используем полные ингредиенты из моков
    });

    const state = store.getState();
    expect(Array.isArray(state.burgerConstructor?.ingredients)).toBe(true);
    expect(state.burgerConstructor.ingredients).toHaveLength(2);
  });

  it('поддерживает async thunk actions', () => {
    const asyncActions = [
      { type: 'ingredients/fetchIngredients/pending' },
      {
        type: 'ingredients/fetchIngredients/fulfilled',
        payload: mockIngredients
      },
      { type: 'feed/getFeedOrders/pending' },
      {
        type: 'user/login/rejected',
        error: { message: 'Ошибка входа' }
      }
    ];

    asyncActions.forEach((action) => {
      store.dispatch(action);
    });

    const state = store.getState();
    expect(state).toBeDefined();
    expect(state.ingredients.items).toEqual(mockIngredients);
    expect(state.ingredients.loading).toBe(false);
    expect(state.user.error).toBe('Ошибка входа');
  });

  it('правильно обрабатывает pending состояния', () => {
    const pendingActions = [
      { type: 'ingredients/fetchIngredients/pending' },
      { type: 'user/login/pending' },
      { type: 'feed/getFeedOrders/pending' },
      { type: 'order/sendOrder/pending' }
    ];

    pendingActions.forEach((action) => {
      store.dispatch(action);
    });

    const state = store.getState();
    expect(state.ingredients.loading).toBe(true);
    expect(state.user.isLoading).toBe(true);
    expect(state.feed.loading).toBe(true);
    expect(state.order.loading).toBe(true);
  });

  it('обрабатывает различные типы ошибок', () => {
    const errorActions = [
      {
        type: 'ingredients/fetchIngredients/rejected',
        error: { message: 'Ошибка загрузки ингредиентов' }
      },
      {
        type: 'user/login/rejected',
        error: { message: 'Ошибка входа' }
      },
      {
        type: 'feed/getFeedOrders/rejected',
        error: { message: 'Ошибка загрузки ленты' }
      }
    ];

    errorActions.forEach((action) => {
      store.dispatch(action);
    });

    const state = store.getState();
    expect(state.ingredients.error).toBe('Ошибка загрузки ингредиентов');
    expect(state.user.error).toBe('Ошибка входа');
    expect(state.feed.error).toBe('Ошибка загрузки ленты');
  });

  it('поддерживает комбинированные сценарии', () => {
    // Симулируем реальный сценарий использования
    const testOrder = mockOrders[0];
    const orderPayload = {
      order: testOrder,
      name: 'Test Order'
    };

    const scenario = [
      // Загружаем ингредиенты
      { type: 'ingredients/fetchIngredients/pending' },
      {
        type: 'ingredients/fetchIngredients/fulfilled',
        payload: mockIngredients
      },
      // Логинимся
      {
        type: 'user/login/fulfilled',
        payload: mockUser
      },
      // Отправляем заказ
      { type: 'order/sendOrder/pending' },
      {
        type: 'order/sendOrder/fulfilled',
        payload: orderPayload
      }
    ];

    // Добавляем ингредиенты в конструктор с помощью action creator
    store.dispatch(addIngredient(mockIngredients[2])); // булка
    store.dispatch(addIngredient(mockIngredients[0])); // начинка

    scenario.forEach((action) => {
      store.dispatch(action);
    });

    const finalState = store.getState();

    // Проверяем финальное состояние
    expect(finalState.ingredients.items).toHaveLength(3);
    expect(finalState.ingredients.loading).toBe(false);
    // После успешного заказа конструктор очищается
    expect(finalState.burgerConstructor.ingredients).toHaveLength(0);
    expect(finalState.burgerConstructor.bun).toBeNull();
    expect(finalState.user.isAuthenticated).toBe(true);
    expect(finalState.user.user).toEqual(mockUser);
    expect(finalState.order.order).toEqual(testOrder);
    expect(finalState.order.loading).toBe(false);
    expect(finalState.order.orderModalOpen).toBe(true);
  });

  it('обрабатывает очистку ошибок', () => {
    // Сначала создаем ошибку
    const errorAction = {
      type: 'user/login/rejected',
      error: { message: 'Ошибка входа' }
    };
    store.dispatch(errorAction);

    let state = store.getState();
    expect(state.user.error).toBe('Ошибка входа');

    // Теперь очищаем ошибку
    const clearAction = { type: 'user/clearError' };
    store.dispatch(clearAction);

    state = store.getState();
    expect(state.user.error).toBeNull();
  });

  it('правильно обрабатывает логаут', () => {
    // Сначала логинимся
    const loginAction = {
      type: 'user/login/fulfilled',
      payload: mockUser
    };
    store.dispatch(loginAction);

    let state = store.getState();
    expect(state.user.isAuthenticated).toBe(true);
    expect(state.user.user).toEqual(mockUser);

    // Теперь разлогиниваемся
    const logoutAction = { type: 'user/logout/fulfilled' };
    store.dispatch(logoutAction);

    state = store.getState();
    expect(state.user.isAuthenticated).toBe(false);
    expect(state.user.user).toBeNull();
    expect(state.user.orders).toEqual([]);
  });

  it('обрабатывает получение заказов пользователя', () => {
    const userOrdersAction = {
      type: 'user/getOrders/fulfilled',
      payload: mockOrders
    };

    store.dispatch(userOrdersAction);
    const state = store.getState();

    expect(state.user.orders).toEqual(mockOrders);
    expect(state.user.ordersLoading).toBe(false);
  });

  it('обрабатывает обновление профиля пользователя', () => {
    // Сначала логинимся
    const loginAction = {
      type: 'user/login/fulfilled',
      payload: mockUser
    };
    store.dispatch(loginAction);

    // Обновляем профиль
    const updatedUser = { ...mockUser, name: 'Updated Name' };
    const updateAction = {
      type: 'user/update/fulfilled',
      payload: updatedUser
    };
    store.dispatch(updateAction);

    const state = store.getState();
    expect(state.user.user).toEqual(updatedUser);
    expect(state.user.isLoading).toBe(false);
  });

  it('проверяет логику добавления булок и ингредиентов', () => {
    // Добавляем булку
    store.dispatch(addIngredient(mockIngredients[2])); // булка

    let state = store.getState();
    expect(state.burgerConstructor.bun).not.toBeNull();
    expect(state.burgerConstructor.ingredients).toHaveLength(0);

    // Добавляем обычные ингредиенты
    store.dispatch(addIngredient(mockIngredients[0])); // начинка
    store.dispatch(addIngredient(mockIngredients[1])); // еще начинка

    state = store.getState();
    expect(state.burgerConstructor.bun).not.toBeNull();
    expect(state.burgerConstructor.ingredients).toHaveLength(2);
  });
});
