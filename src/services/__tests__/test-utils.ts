import { configureStore } from '@reduxjs/toolkit';

// Создание тестового стора
export const createTestStore = (reducer: any, initialState?: any) =>
  configureStore({
    reducer: { test: reducer },
    preloadedState: initialState ? { test: initialState } : undefined
  });

// Получение состояния
export const getState = (store: any) => store.getState().test;

// Диспатч и получение состояния
export const dispatchAndGetState = (store: any, action: any) => {
  store.dispatch(action);
  return getState(store);
};
