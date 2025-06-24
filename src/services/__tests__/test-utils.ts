import { configureStore } from '@reduxjs/toolkit';

export const createStore = (reducer: any) =>
  configureStore({ reducer: { test: reducer } });

export const createTestStore = (reducer: any) => createStore(reducer);

export const getState = (store: any) => store.getState().test;

export const dispatch = (store: any, action: any) => {
  store.dispatch(action);
  return getState(store);
};

export const dispatchAndGetState = dispatch;

// Создает действия для async thunk
export const createActions = (name: string) => ({
  pending: { type: `${name}/pending` },
  fulfilled: (data: any) => ({ type: `${name}/fulfilled`, payload: data }),
  rejected: (error = 'Error') => ({ type: `${name}/rejected`, error: { message: error } })
});
