import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_STATES, ERROR_MESSAGES } from '../utils/constants';
import {
  loginUser,
  registerUser,
  logoutUser,
  checkUserAuth,
  updateUser,
  getUserOrders
} from '../thunks/user.thunks';

const userSlice = createSlice({
  name: 'user',
  initialState: INITIAL_STATES.user,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Login user
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || ERROR_MESSAGES.LOGIN_ERROR;
      })

      // Register user
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || ERROR_MESSAGES.REGISTER_ERROR;
      })

      // Logout user
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.orders = [];
      })

      // Check user auth
      .addCase(checkUserAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(checkUserAuth.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      })

      // Update user
      .addCase(updateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || ERROR_MESSAGES.UPDATE_ERROR;
      })

      // Get user orders
      .addCase(getUserOrders.pending, (state) => {
        state.ordersLoading = true;
      })
      .addCase(getUserOrders.fulfilled, (state, action) => {
        state.ordersLoading = false;
        state.orders = action.payload;
      })
      .addCase(getUserOrders.rejected, (state, action) => {
        state.ordersLoading = false;
        state.error = action.error.message || ERROR_MESSAGES.ORDERS_ERROR;
      });
  }
});

export const { clearError } = userSlice.actions;
export default userSlice.reducer;
