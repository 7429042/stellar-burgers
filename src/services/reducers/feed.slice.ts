import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_STATES } from '../utils/constants';
import { handleAsyncState, filterOrdersByStatus } from '../utils/helpers';
import { getFeedOrders } from '../thunks/feed.thunks';

const feedSlice = createSlice({
  name: 'feed',
  initialState: INITIAL_STATES.feed,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getFeedOrders.pending, handleAsyncState.pending)
      .addCase(getFeedOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;

        const filteredOrders = filterOrdersByStatus(action.payload.orders);
        state.pendingOrders = filteredOrders.pendingOrders;
        state.doneOrders = filteredOrders.doneOrders;
      })
      .addCase(getFeedOrders.rejected, handleAsyncState.rejected);
  }
});

export default feedSlice.reducer;
