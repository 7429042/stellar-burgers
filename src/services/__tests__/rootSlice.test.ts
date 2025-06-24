import { configureStore } from '@reduxjs/toolkit';
import ingredientsReducer from '../reducers/ingredients.slice';
import constructorReducer, {
  addIngredient
} from '../reducers/constructor.slice';
import userReducer from '../reducers/user.slice';
import orderReducer from '../reducers/order.slice';
import feedReducer from '../reducers/feed.slice';
import { testIngredients, testOrders, user } from './mocks';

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
});
