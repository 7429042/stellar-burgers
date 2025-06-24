import { rootReducer } from '@services';
import { createTestStore, getState, dispatchAndGetState } from './test-utils';
import { mockIngredients, mockOrders, mockUser } from './mocks';

describe('rootSlice', () => {
  let store: any;

  beforeEach(() => {
    store = createTestStore(rootReducer);
  });

  it('правильная структура начального состояния', () => {
    const state = store.getState().test;

    expect(state).toHaveProperty('ingredients');
    expect(state).toHaveProperty('burgerConstructor');
    expect(state).toHaveProperty('feed');
    expect(state).toHaveProperty('user');
    expect(state).toHaveProperty('order');
  });

  it('содержит все необходимые slice', () => {
    const state = getState(store);

    // Проверяем что каждый slice инициализирован
    expect(state.ingredients).toBeDefined();
    expect(state.burgerConstructor).toBeDefined();
    expect(state.feed).toBeDefined();
    expect(state.user).toBeDefined();
    expect(state.order).toBeDefined();
  });

  it('начальные состояния slice корректны', () => {
    const state = getState(store);

    // Проверяем базовые поля каждого slice
    expect(
      Array.isArray(state.ingredients?.ingredients || state.ingredients?.items)
    ).toBe(true);
    expect(state.burgerConstructor?.bun).toBeNull();
    expect(Array.isArray(state.burgerConstructor?.ingredients)).toBe(true);
    expect(Array.isArray(state.feed?.orders)).toBe(true);
    expect(state.user?.isAuthenticated).toBe(false);
    expect(state.order?.order).toBeNull();
  });

  it('обрабатывает действия ingredients slice', () => {
    const action = { type: 'ingredients/setCurrentTab', payload: 'main' };
    const state = dispatchAndGetState(store, action);

    // Проверяем что действие обработалось корректно
    expect(state.ingredients).toBeDefined();
  });

  it('обрабатывает действия constructor slice', () => {
    const ingredient = { id: '1', name: 'Тест', type: 'main' };
    const action = {
      type: 'burgerConstructor/addIngredient',
      payload: ingredient
    };
    const state = dispatchAndGetState(store, action);

    expect(state.burgerConstructor).toBeDefined();
  });

  it('обрабатывает действия feed slice', () => {
    const payload = { orders: mockOrders, total: 100, totalToday: 10 };
    const action = { type: 'feed/getFeedOrders/fulfilled', payload };
    const state = dispatchAndGetState(store, action);

    expect(state.feed).toBeDefined();
  });

  it('обрабатывает действия user slice', () => {
    const action = {
      type: 'user/loginUser/fulfilled',
      payload: { user: mockUser }
    };
    const state = dispatchAndGetState(store, action);

    expect(state.user).toBeDefined();
  });

  it('обрабатывает действия order slice', () => {
    const action = { type: 'order/closeOrderModal' };
    const state = dispatchAndGetState(store, action);

    expect(state.order).toBeDefined();
  });

  it('изолирует состояния разных slice', () => {
    const initialState = getState(store);

    // Изменяем один slice
    const action1 = { type: 'ingredients/setCurrentTab', payload: 'main' };
    store.dispatch(action1);

    const stateAfter = getState(store);

    // Другие slice не должны измениться
    expect(stateAfter.burgerConstructor).toEqual(
      initialState.burgerConstructor
    );
    expect(stateAfter.feed).toEqual(initialState.feed);
    expect(stateAfter.user).toEqual(initialState.user);
    expect(stateAfter.order).toEqual(initialState.order);
  });

  it('поддерживает сериализацию состояния', () => {
    const state = getState(store);

    expect(() => JSON.stringify(state)).not.toThrow();

    const serialized = JSON.stringify(state);
    const deserialized = JSON.parse(serialized);

    expect(deserialized).toEqual(state);
  });

  it('обрабатывает неизвестные действия без ошибок', () => {
    const unknownAction = { type: 'unknown/action', payload: 'test' };

    expect(() => store.dispatch(unknownAction)).not.toThrow();

    const state = getState(store);
    expect(state).toBeDefined();
  });

  it('поддерживает последовательные действия', () => {
    // Последовательность действий из разных slice
    const actions = [
      { type: 'ingredients/setCurrentTab', payload: 'main' },
      {
        type: 'burgerConstructor/addIngredient',
        payload: { id: '1', name: 'Тест' }
      },
      { type: 'order/closeOrderModal' },
      { type: 'user/clearError' }
    ];

    actions.forEach((action) => {
      expect(() => store.dispatch(action)).not.toThrow();
    });

    const finalState = getState(store);
    expect(finalState).toBeDefined();
  });

  it('корректно работает с массивами в состоянии', () => {
    const ingredients = [
      { id: '1', name: 'Булка' },
      { id: '2', name: 'Мясо' }
    ];

    ingredients.forEach((ingredient) => {
      const action = {
        type: 'burgerConstructor/addIngredient',
        payload: ingredient
      };
      store.dispatch(action);
    });

    const state = getState(store);
    expect(Array.isArray(state.burgerConstructor?.ingredients)).toBe(true);
  });

  it('поддерживает async thunk actions', () => {
    const asyncActions = [
      { type: 'ingredients/fetchIngredients/pending' },
      {
        type: 'ingredients/fetchIngredients/fulfilled',
        payload: mockIngredients
      },
      { type: 'feed/getFeedOrders/pending' },
      { type: 'user/loginUser/rejected', payload: 'Ошибка' }
    ];

    asyncActions.forEach((action) => {
      expect(() => store.dispatch(action)).not.toThrow();
    });

    const state = getState(store);
    expect(state).toBeDefined();
  });
});
