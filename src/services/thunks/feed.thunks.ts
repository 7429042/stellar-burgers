import { createAsyncThunk } from '@reduxjs/toolkit';
import { getFeedsApi } from '@api';
import { ERROR_MESSAGES } from '../utils/constants';

export const getFeedOrders = createAsyncThunk(
  'feed/getFeedOrders',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getFeedsApi();
      return data;
    } catch (error) {
      return rejectWithValue(ERROR_MESSAGES.FETCH_FEED);
    }
  }
);
