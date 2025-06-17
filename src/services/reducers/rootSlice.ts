import {
  createSlice,
  createAsyncThunk,
  PayloadAction,
  combineReducers,
  createSelector
} from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';
import {
  getFeedsApi,
  getIngredientsApi,
  getOrdersApi,
  getUserApi,
  loginUserApi,
  logoutApi,
  orderBurgerApi,
  registerUserApi,
  TLoginData,
  TRegisterData,
  updateUserApi
} from '@api';
import {
  TIngredient,
  TConstructorIngredient,
  TOrder,
  TTabMode,
  TUser
} from '@utils-types';
import { setCookie } from '../../utils/cookie';

export type RootState = {
  ingredients: IngredientsState;
  burgerConstructor: ConstructorState;
  order: OrderState;
  user: UserState;
  feed: FeedState;
};

interface IngredientsState {
  items: TIngredient[];
  buns: TIngredient[];
  mains: TIngredient[];
  sauces: TIngredient[];
  loading: boolean;
  error: string | null;
  currentTab: TTabMode;
}

interface ConstructorState {
  bun: TIngredient | null;
  ingredients: TConstructorIngredient[];
}

interface OrderState {
  order: TOrder | null;
  orders: TOrder[];
  name: string | null;
  orderNumber: number | null;
  loading: boolean;
  error: string | null;
  orderModalOpen: boolean;
}

interface UserState {
  user: TUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  orders: TOrder[];
  ordersLoading: boolean;
}

interface FeedState {
  orders: TOrder[];
  total: number;
  totalToday: number;
  loading: boolean;
  error: string | null;
  pendingOrders: TOrder[];
  doneOrders: TOrder[];
}

const ingredientsInitialState: IngredientsState = {
  items: [],
  buns: [],
  mains: [],
  sauces: [],
  loading: false,
  error: null,
  currentTab: 'bun'
};

const constructorInitialState: ConstructorState = {
  bun: null,
  ingredients: []
};

const orderInitialState: OrderState = {
  order: null,
  orders: [],
  name: null,
  orderNumber: null,
  loading: false,
  error: null,
  orderModalOpen: false
};

const userInitialState: UserState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  orders: [],
  ordersLoading: false
};

const feedInitialState: FeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  loading: false,
  error: null,
  pendingOrders: [],
  doneOrders: []
};

export const fetchIngredients = createAsyncThunk(
  'ingredients/fetchIngredients',
  async (_, { rejectWithValue }) => {
    try {
      return await getIngredientsApi();
    } catch (error) {
      return rejectWithValue('Не удалось загрузить ингредиенты');
    }
  }
);

export const sendOrder = createAsyncThunk(
  'order/sendOrder',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { bun, ingredients } = state.burgerConstructor;
      const { isAuthenticated } = state.user;

      if (!isAuthenticated) {
        return rejectWithValue(
          'Для оформления заказа необходимо войти в систему'
        );
      }

      if (!bun) {
        return rejectWithValue('Необходимо добавить булку');
      }

      const ingredientsIds = [
        bun._id,
        ...ingredients.map((item) => item._id),
        bun._id
      ];

      return await orderBurgerApi(ingredientsIds);
    } catch (error) {
      return rejectWithValue('Не удалось оформить заказ');
    }
  }
);

export const loginUser = createAsyncThunk(
  'user/login',
  async (data: TLoginData) => {
    const response = await loginUserApi(data);
    localStorage.setItem('refreshToken', response.refreshToken);
    setCookie('accessToken', response.accessToken);
    return response.user;
  }
);

export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData) => {
    const response = await registerUserApi(data);
    localStorage.setItem('refreshToken', response.refreshToken);
    setCookie('accessToken', response.accessToken);
    return response.user;
  }
);

export const logoutUser = createAsyncThunk('user/logout', async () => {
  await logoutApi();
  localStorage.removeItem('refreshToken');
  setCookie('accessToken', '');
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

export const getFeedOrders = createAsyncThunk(
  'feed/getFeedOrders',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getFeedsApi();
      return data;
    } catch (error) {
      return rejectWithValue('Не удалось загрузить ленту заказов');
    }
  }
);

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState: ingredientsInitialState,
  reducers: {
    setCurrentTab: (state, action: PayloadAction<TTabMode>) => {
      state.currentTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchIngredients.fulfilled,
        (state, action: PayloadAction<TIngredient[]>) => {
          state.loading = false;
          state.items = action.payload;
          state.buns = action.payload.filter((item) => item.type === 'bun');
          state.mains = action.payload.filter((item) => item.type === 'main');
          state.sauces = action.payload.filter((item) => item.type === 'sauce');
        }
      )
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

const constructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState: constructorInitialState,
  reducers: {
    addIngredient: (state, action: PayloadAction<TIngredient>) => {
      const ingredient = action.payload;

      if (ingredient.type === 'bun') {
        state.bun = ingredient;
      } else {
        const newIngredient = {
          ...ingredient,
          id: uuidv4()
        };
        state.ingredients.push(newIngredient);
      }
    },
    removeIngredient: (state, action: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter(
        (item) => item.id !== action.payload
      );
    },
    moveIngredient: (
      state,
      action: PayloadAction<{ dragIndex: number; hoverIndex: number }>
    ) => {
      const { dragIndex, hoverIndex } = action.payload;
      const dragItem = state.ingredients[dragIndex];
      state.ingredients.splice(dragIndex, 1);
      state.ingredients.splice(hoverIndex, 0, dragItem);
    },
    clearConstructor: (state) => {
      state.bun = null;
      state.ingredients = [];
    }
  },
  extraReducers: (builder) => {
    builder.addCase(sendOrder.fulfilled, (state) => {
      state.bun = null;
      state.ingredients = [];
    });
  }
});

const orderSlice = createSlice({
  name: 'order',
  initialState: orderInitialState,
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
      .addCase(sendOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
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
      .addCase(sendOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState: userInitialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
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
        state.error = action.error.message || 'Ошибка входа';
      })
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
        state.error = action.error.message || 'Ошибка регистрации';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.orders = [];
      })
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
        state.error = action.error.message || 'Ошибка обновления профиля';
      })
      .addCase(getUserOrders.pending, (state) => {
        state.ordersLoading = true;
      })
      .addCase(getUserOrders.fulfilled, (state, action) => {
        state.ordersLoading = false;
        state.orders = action.payload;
      })
      .addCase(getUserOrders.rejected, (state, action) => {
        state.ordersLoading = false;
        state.error = action.error.message || 'Ошибка загрузки заказов';
      });
  }
});

const feedSlice = createSlice({
  name: 'feed',
  initialState: feedInitialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getFeedOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFeedOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;

        state.pendingOrders = action.payload.orders.filter(
          (order) => order.status === 'pending' || order.status === 'created'
        );
        state.doneOrders = action.payload.orders.filter(
          (order) => order.status === 'done'
        );
      })
      .addCase(getFeedOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});
export const selectIngredientCounts = createSelector(
  (state: RootState) => state.burgerConstructor.bun,
  (state: RootState) => state.burgerConstructor.ingredients,
  (bun, ingredients) => {
    const counts: { [key: string]: number } = {};

    if (bun) {
      counts[bun._id] = 2;
    }

    ingredients.forEach((ingredient) => {
      counts[ingredient._id] = (counts[ingredient._id] || 0) + 1;
    });

    return counts;
  }
);

export const { setCurrentTab } = ingredientsSlice.actions;
export const { clearError } = userSlice.actions;
export const {
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} = constructorSlice.actions;
export const { openOrderModal, closeOrderModal, setOrders } =
  orderSlice.actions;

export const rootReducer = combineReducers({
  ingredients: ingredientsSlice.reducer,
  burgerConstructor: constructorSlice.reducer,
  order: orderSlice.reducer,
  user: userSlice.reducer,
  feed: feedSlice.reducer
});
