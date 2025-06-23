import { createAsyncThunk } from '@reduxjs/toolkit';
import { orderBurgerApi } from '@api';
import { RootState } from '../types';
import { ERROR_MESSAGES } from '../utils/constants';

export const sendOrder = createAsyncThunk(
  'order/sendOrder',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { bun, ingredients } = state.burgerConstructor;
      const { isAuthenticated } = state.user;

      if (!isAuthenticated) {
        return rejectWithValue(ERROR_MESSAGES.AUTH_REQUIRED);
      }

      if (!bun) {
        return rejectWithValue(ERROR_MESSAGES.BUN_REQUIRED);
      }

      const ingredientsIds = [
        bun._id,
        ...ingredients.map((item) => item._id),
        bun._id
      ];

      return await orderBurgerApi(ingredientsIds);
    } catch (error) {
      return rejectWithValue(ERROR_MESSAGES.SEND_ORDER);
    }
  }
);
