import constructorReducer, {
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} from '../reducers/constructor.slice';
import { createTestStore, getState, dispatch } from './test-utils';
import { ingredient, bun } from './mocks';

describe('constructorSlice', () => {
  const initialState = {
    bun: null,
    ingredients: []
  };

  it('начальное состояние', () => {
    const store = createTestStore(constructorReducer);
    expect(getState(store)).toEqual(initialState);
  });

  it('добавляет ингредиент', () => {
    const store = createTestStore(constructorReducer);
    const state = dispatch(store, addIngredient(ingredient('1')));

    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0].name).toBe('Test main 1');
    expect(state.ingredients[0].id).toBeDefined();
  });

  it('добавляет булку', () => {
    const store = createTestStore(constructorReducer);
    const state = dispatch(store, addIngredient(bun('1')));

    expect(state.bun.name).toBe('Test bun 1');
  });

  it('заменяет булку', () => {
    const store = createTestStore(constructorReducer);
    dispatch(store, addIngredient(bun('1')));
    const state = dispatch(store, addIngredient(bun('2')));

    expect(state.bun.name).toBe('Test bun 2');
  });

  it('удаляет ингредиент', () => {
    const store = createTestStore(constructorReducer);
    dispatch(store, addIngredient(ingredient('1')));

    const { ingredients } = getState(store);
    const state = dispatch(store, removeIngredient(ingredients[0].id));

    expect(state.ingredients).toHaveLength(0);
  });

  it('перемещает ингредиенты', () => {
    const store = createTestStore(constructorReducer);
    dispatch(store, addIngredient(ingredient('1')));
    dispatch(store, addIngredient(ingredient('2')));

    const state = dispatch(
      store,
      moveIngredient({ dragIndex: 0, hoverIndex: 1 })
    );

    expect(state.ingredients[0].name).toBe('Test main 2');
    expect(state.ingredients[1].name).toBe('Test main 1');
  });

  it('очищает конструктор', () => {
    const store = createTestStore(constructorReducer);
    dispatch(store, addIngredient(bun('1')));
    dispatch(store, addIngredient(ingredient('1')));

    const state = dispatch(store, clearConstructor());

    expect(state).toEqual(initialState);
  });
});
