import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  getUserApi,
  loginUserApi,
  logoutApi,
  registerUserApi,
  TLoginData,
  TRegisterData,
  updateUserApi,
  getOrdersApi
} from '@api';
import { setAuthTokens, clearAuthTokens } from '../utils/helpers';

export const loginUser = createAsyncThunk(
  'user/login',
  async (data: TLoginData) => {
    const response = await loginUserApi(data);
    setAuthTokens(response.refreshToken, response.accessToken);
    return response.user;
  }
);

export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData) => {
    const response = await registerUserApi(data);
    setAuthTokens(response.refreshToken, response.accessToken);
    return response.user;
  }
);

export const logoutUser = createAsyncThunk('user/logout', async () => {
  await logoutApi();
  clearAuthTokens();
});

export const checkUserAuth = createAsyncThunk('user/checkAuth', async () => {
  const response = await getUserApi();
  return response.user;
});

export const updateUser = createAsyncThunk(
  'user/update',
  async (userData: Partial<TRegisterData>) => {
    const response = await updateUserApi(userData);
    return response.user;
  }
);

export const getUserOrders = createAsyncThunk('user/getOrders', async () => {
  const orders = await getOrdersApi();
  return orders;
});
