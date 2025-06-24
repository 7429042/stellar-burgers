import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, addIngredient } from '@services';
import { testIngredients, user } from './mocks';

describe('rootSlice', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({ reducer: rootReducer });
  });

  it('корректная структура состояния', () => {
    const state = store.getState();

    expect(state).toHaveProperty('ingredients');
    expect(state).toHaveProperty('burgerConstructor');
    expect(state).toHaveProperty('feed');
    expect(state).toHaveProperty('user');
    expect(state).toHaveProperty('order');
  });

  it('начальные состояния корректны', () => {
    const state = store.getState();

    expect(Array.isArray(state.ingredients.items)).toBe(true);
    expect(state.burgerConstructor.bun).toBeNull();
    expect(state.user.isAuthenticated).toBe(false);
    expect(state.order.order).toBeNull();
  });

  it('обработка действий slice', () => {
    // Ingredients
    store.dispatch({
      type: 'ingredients/fetchIngredients/fulfilled',
      payload: testIngredients
    });

    // Constructor
    store.dispatch(addIngredient(testIngredients[0]));

    // User
    store.dispatch({
      type: 'user/login/fulfilled',
      payload: user
    });

    const state = store.getState();

    expect(state.ingredients.items).toEqual(testIngredients);
    expect(state.burgerConstructor.ingredients).toHaveLength(1);
    expect(state.user.isAuthenticated).toBe(true);
  });

  it('изоляция состояний', () => {
    const initialState = store.getState();

    store.dispatch({
      type: 'ingredients/fetchIngredients/fulfilled',
      payload: testIngredients
    });

    const stateAfter = store.getState();

    expect(stateAfter.burgerConstructor).toEqual(
      initialState.burgerConstructor
    );
    expect(stateAfter.user).toEqual(initialState.user);
    expect(stateAfter.ingredients).not.toEqual(initialState.ingredients);
  });

  it('сериализация состояния', () => {
    const state = store.getState();
    expect(() => JSON.stringify(state)).not.toThrow();
  });

  it('должен возвращать начальное состояние при вызове с неизвестным экшеном', () => {
    const fakeAction = { type: 'UNKNOWN_ACTION' };
    const state = rootReducer(undefined, fakeAction);

    expect(state).toHaveProperty('ingredients');
    expect(state).toHaveProperty('burgerConstructor');
    expect(state).toHaveProperty('feed');
    expect(state).toHaveProperty('user');
    expect(state).toHaveProperty('order');

    expect(Array.isArray(state.ingredients.items)).toBe(true);
    expect(state.ingredients.items).toHaveLength(0);
    expect(state.burgerConstructor.bun).toBeNull();
    expect(state.burgerConstructor.ingredients).toEqual([]);
    expect(state.user.isAuthenticated).toBe(false);
    expect(state.user.user).toBeNull();
    expect(state.order.order).toBeNull();
    expect(state.order.loading).toBe(false);
  });

  it('не должен мутировать существующее состояние при неизвестном экшене', () => {
    const initialState = store.getState();
    const fakeAction = { type: 'UNKNOWN_ACTION' };

    store.dispatch(fakeAction);
    const stateAfter = store.getState();

    expect(stateAfter).toEqual(initialState);

    expect(stateAfter.ingredients).toBe(initialState.ingredients);
    expect(stateAfter.burgerConstructor).toBe(initialState.burgerConstructor);
    expect(stateAfter.feed).toBe(initialState.feed);
    expect(stateAfter.user).toBe(initialState.user);
    expect(stateAfter.order).toBe(initialState.order);
  });
});
