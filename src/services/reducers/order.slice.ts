import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TOrder } from '@utils-types';
import { INITIAL_STATES } from '../utils/constants';
import { handleAsyncState } from '../utils/helpers';
import { sendOrder } from '../thunks/order.thunks';

const orderSlice = createSlice({
  name: 'order',
  initialState: INITIAL_STATES.order,
  reducers: {
    openOrderModal: (state) => {
      state.orderModalOpen = true;
    },
    closeOrderModal: (state) => {
      state.orderModalOpen = false;
      state.orderNumber = null;
      state.order = null;
      state.name = null;
    },
    setOrders: (state, action: PayloadAction<TOrder[]>) => {
      state.orders = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendOrder.pending, handleAsyncState.pending)
      .addCase(
        sendOrder.fulfilled,
        (state, action: PayloadAction<{ order: TOrder; name: string }>) => {
          state.loading = false;
          state.order = action.payload.order;
          state.name = action.payload.name;
          state.orderNumber = action.payload.order.number;
          state.orderModalOpen = true;
          state.orders.push(action.payload.order);
        }
      )
      .addCase(sendOrder.rejected, handleAsyncState.rejected);
  }
});

export const { openOrderModal, closeOrderModal, setOrders } =
  orderSlice.actions;
export default orderSlice.reducer;
