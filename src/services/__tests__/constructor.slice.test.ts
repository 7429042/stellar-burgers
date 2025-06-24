import constructorReducer, {
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} from '../reducers/constructor.slice';
import { createTestStore, getState, dispatchAndGetState } from './test-utils';
import { mockIngredient, mockBun } from './mocks';

describe('constructorSlice', () => {
  let store: any;

  beforeEach(() => {
    store = createTestStore(constructorReducer);
  });

  it('начальное состояние', () => {
    expect(getState(store)).toEqual({
      bun: null,
      ingredients: []
    });
  });

  it('добавление ингредиента', () => {
    const ingredient = mockIngredient('1');
    const state = dispatchAndGetState(store, addIngredient(ingredient));

    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0]).toMatchObject(ingredient);
    expect(state.ingredients[0].id).toBeDefined();
  });

  it('добавление булки', () => {
    const bun = mockBun('1');
    const state = dispatchAndGetState(store, addIngredient(bun));

    expect(state.bun).toMatchObject(bun);
  });

  it('удаление ингредиента', () => {
    // Сначала добавляем ингредиент
    const ingredient = mockIngredient('1');
    store.dispatch(addIngredient(ingredient));

    // Получаем состояние после добавления чтобы узнать сгенерированный id
    const stateAfterAdd = getState(store);
    const addedIngredient = stateAfterAdd.ingredients[0];
    const generatedId = addedIngredient.id;

    // Теперь удаляем по правильному id
    const state = dispatchAndGetState(store, removeIngredient(generatedId));
    expect(state.ingredients).toHaveLength(0);
  });

  it('перемещение ингредиента', () => {
    const ing1 = mockIngredient('1');
    const ing2 = mockIngredient('2');

    store.dispatch(addIngredient(ing1));
    store.dispatch(addIngredient(ing2));

    const state = dispatchAndGetState(
      store,
      moveIngredient({ dragIndex: 0, hoverIndex: 1 })
    );
    expect(state.ingredients[0].name).toBe('Ингредиент 2');
    expect(state.ingredients[1].name).toBe('Ингредиент 1');
  });

  it('очистка конструктора', () => {
    store.dispatch(addIngredient(mockBun('1')));
    store.dispatch(addIngredient(mockIngredient('1')));

    const state = dispatchAndGetState(store, clearConstructor());

    expect(state).toEqual({ bun: null, ingredients: [] });
  });

  it('замена булки при добавлении новой', () => {
    const bun1 = mockBun('1');
    const bun2 = mockBun('2');

    store.dispatch(addIngredient(bun1));
    const state = dispatchAndGetState(store, addIngredient(bun2));

    expect(state.bun).toMatchObject(bun2);
    expect(state.bun.name).toBe('Булка 2');
  });

  it('не влияет на булку при удалении ингредиентов', () => {
    const bun = mockBun('1');
    const ingredient = mockIngredient('1');

    store.dispatch(addIngredient(bun));
    store.dispatch(addIngredient(ingredient));

    const stateAfterAdd = getState(store);
    const generatedId = stateAfterAdd.ingredients[0].id;

    const state = dispatchAndGetState(store, removeIngredient(generatedId));

    expect(state.bun).toMatchObject(bun);
    expect(state.ingredients).toHaveLength(0);
  });
});
