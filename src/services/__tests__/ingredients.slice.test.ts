import ingredientsReducer from '../reducers/ingredients.slice';
import { createStore, getState, dispatch, createActions } from './test-utils';
import { ingredient, bun } from './mocks';

describe('ingredientsSlice', () => {
  const actions = createActions('ingredients/fetchIngredients');
  const testData = [ingredient('1'), ingredient('2'), bun('3')];

  it('начальное состояние', () => {
    const store = createStore(ingredientsReducer);
    expect(getState(store)).toEqual({
      items: [],
      buns: [],
      mains: [],
      sauces: [],
      currentTab: 'bun',
      loading: false,
      error: null
    });
  });

  it('pending - показывает загрузку', () => {
    const store = createStore(ingredientsReducer);
    const state = dispatch(store, actions.pending);

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('fulfilled - сохраняет данные', () => {
    const store = createStore(ingredientsReducer);
    const state = dispatch(store, actions.fulfilled(testData));

    expect(state.loading).toBe(false);
    expect(state.items).toEqual(testData);
    expect(state.buns).toHaveLength(1);
    expect(state.mains).toHaveLength(2);
  });

  it('rejected - показывает ошибку', () => {
    const store = createStore(ingredientsReducer);
    const state = dispatch(store, actions.rejected('Load failed'));

    expect(state.loading).toBe(false);
    expect(state.error).toBe('Load failed');
  });

  it('пустой массив ингредиентов', () => {
    const store = createStore(ingredientsReducer);
    const state = dispatch(store, actions.fulfilled([]));

    expect(state.items).toEqual([]);
    expect(state.buns).toEqual([]);
    expect(state.mains).toEqual([]);
    expect(state.sauces).toEqual([]);
  });
});
