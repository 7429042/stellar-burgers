import ingredientsReducer from '../reducers/ingredients.slice';
import { createTestStore, getState, dispatchAndGetState } from './test-utils';
import { mockIngredients, mockBun, THUNK_NAMES } from './mocks';

describe('ingredientsSlice', () => {
  let store: any;

  beforeEach(() => {
    store = createTestStore(ingredientsReducer);
  });

  it('начальное состояние', () => {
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

  it('pending состояние', () => {
    const action = { type: `${THUNK_NAMES.FETCH_INGREDIENTS}/pending` };
    const state = dispatchAndGetState(store, action);
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('успешная загрузка ингредиентов', () => {
    const action = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/fulfilled`,
      payload: mockIngredients
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.items).toEqual(mockIngredients);
    expect(state.error).toBeNull();

    // Проверяем что ингредиенты разделены по категориям
    expect(state.buns).toHaveLength(1); // mockBun('bun1')
    expect(state.mains).toHaveLength(2); // mockIngredient('1') и mockIngredient('2')
    expect(state.sauces).toHaveLength(0);
  });

  it('ошибка загрузки', () => {
    const errorMessage = 'Ошибка загрузки';
    const action = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/rejected`,
      payload: errorMessage
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.error).toBe(errorMessage);
    expect(state.items).toEqual([]); // Ингредиенты остаются пустыми при ошибке
  });

  it('повторная загрузка обновляет данные', () => {
    // Первая загрузка
    const firstAction = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/fulfilled`,
      payload: [mockIngredients[0]]
    };
    let state = dispatchAndGetState(store, firstAction);
    expect(state.items).toHaveLength(1);

    // Вторая загрузка
    const secondAction = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/fulfilled`,
      payload: mockIngredients
    };
    state = dispatchAndGetState(store, secondAction);
    expect(state.items).toEqual(mockIngredients);
    expect(state.items).toHaveLength(mockIngredients.length);
  });

  it('сброс ошибки при новой загрузке', () => {
    // Устанавливаем ошибку
    const errorAction = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/rejected`,
      payload: 'Ошибка'
    };
    store.dispatch(errorAction);
    let state = getState(store);
    expect(state.error).toBe('Ошибка');

    // Начинаем новую загрузку
    const pendingAction = { type: `${THUNK_NAMES.FETCH_INGREDIENTS}/pending` };
    state = dispatchAndGetState(store, pendingAction);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(true);
  });

  it('обработка пустого массива ингредиентов', () => {
    const action = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/fulfilled`,
      payload: []
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.items).toEqual([]);
    expect(state.error).toBeNull();
    expect(state.buns).toEqual([]);
    expect(state.mains).toEqual([]);
    expect(state.sauces).toEqual([]);
  });

  it('разделение ингредиентов по типам', () => {
    // Создаем тестовые данные с разными типами
    const testIngredients = [
      mockBun('bun1'),
      mockBun('bun2'),
      { ...mockIngredients[0], type: 'sauce', _id: 'sauce1' },
      { ...mockIngredients[1], type: 'main', _id: 'main1' }
    ];

    const action = {
      type: `${THUNK_NAMES.FETCH_INGREDIENTS}/fulfilled`,
      payload: testIngredients
    };
    const state = dispatchAndGetState(store, action);

    expect(state.items).toEqual(testIngredients);
    expect(state.buns).toHaveLength(2);
    expect(state.sauces).toHaveLength(1);
    expect(state.mains).toHaveLength(1);

    // Проверяем содержимое категорий
    expect(state.buns.every((item: any) => item.type === 'bun')).toBe(true);
    expect(state.sauces.every((item: any) => item.type === 'sauce')).toBe(true);
    expect(state.mains.every((item: any) => item.type === 'main')).toBe(true);
  });

  it('смена активной вкладки', () => {
    // Если есть экшен для смены вкладки
    const setTabAction = { type: 'ingredients/setCurrentTab', payload: 'main' };
    const state = dispatchAndGetState(store, setTabAction);

    // Если такого экшена нет, этот тест можно удалить
    expect(state.currentTab).toBe('main');
  });
});
