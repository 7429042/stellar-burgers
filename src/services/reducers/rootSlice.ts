import {
  createSlice,
  createAsyncThunk,
  PayloadAction,
  combineReducers
} from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';
import { getIngredientsApi, orderBurgerApi } from '@api';
import {
  TIngredient,
  TConstructorIngredient,
  TOrder,
  TTabMode
} from '@utils-types';

// Измените тип RootState
export type RootState = {
  ingredients: IngredientsState;
  burgerConstructor: ConstructorState; // Изменено с constructor на burgerConstructor
  order: OrderState;
};

// ======== Ингредиенты ========
interface IngredientsState {
  items: TIngredient[];
  buns: TIngredient[];
  mains: TIngredient[];
  sauces: TIngredient[];
  loading: boolean;
  error: string | null;
  currentTab: TTabMode;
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

// ======== Конструктор ========
interface ConstructorState {
  bun: TIngredient | null;
  ingredients: TConstructorIngredient[];
}

const constructorInitialState: ConstructorState = {
  bun: null,
  ingredients: []
};

// ======== Заказ ========
interface OrderState {
  order: TOrder | null;
  orders: TOrder[]; // Добавляем массив всех заказов
  name: string | null;
  orderNumber: number | null;
  loading: boolean;
  error: string | null;
  orderModalOpen: boolean;
}

const orderInitialState: OrderState = {
  order: null,
  orders: [], // Инициализируем пустым массивом
  name: null,
  orderNumber: null,
  loading: false,
  error: null,
  orderModalOpen: false
};

// ======== Асинхронные Thunk-функции ========

// Получение ингредиентов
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

// Thunk для отправки заказа - обновите путь к состоянию
export const sendOrder = createAsyncThunk(
  'order/sendOrder',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { bun, ingredients } = state.burgerConstructor; // Изменено

      if (!bun) {
        return rejectWithValue('Необходимо добавить булку');
      }

      // Формируем массив ID ингредиентов для заказа
      const ingredientsIds = [
        bun._id,
        ...ingredients.map((item) => item._id),
        bun._id
      ];

      // Отправляем заказ
      return await orderBurgerApi(ingredientsIds);
    } catch (error) {
      return rejectWithValue('Не удалось оформить заказ');
    }
  }
);

// ======== Слайсы ========

// Слайс ингредиентов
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

          // Группировка ингредиентов по типу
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

// Обновите слайс конструктора
const constructorSlice = createSlice({
  name: 'burgerConstructor', // Изменено имя
  initialState: constructorInitialState,
  reducers: {
    // ... остальные reducers остаются без изменений
    addIngredient: (state, action: PayloadAction<TIngredient>) => {
      const ingredient = action.payload;

      // ОТЛАДКА: Логируем добавление ингредиента
      console.log('🔥 addIngredient action вызван:', {
        ingredientName: ingredient.name,
        ingredientId: ingredient._id,
        ingredientType: ingredient.type
      });

      if (ingredient.type === 'bun') {
        console.log('🍞 Добавляем булку:', ingredient.name);
        state.bun = ingredient;
      } else {
        const newId = uuidv4();
        const newIngredient = {
          ...ingredient,
          id: newId
        };

        console.log('🥬 Добавляем ингредиент в конструктор:', {
          originalId: ingredient._id,
          newUniqueId: newId,
          name: ingredient.name,
          currentConstructorLength: state.ingredients.length
        });

        state.ingredients.push(newIngredient);

        console.log('📋 Состояние конструктора после добавления:', {
          totalIngredients: state.ingredients.length,
          allIngredients: state.ingredients.map((item) => ({
            id: item.id,
            name: item.name,
            originalId: item._id
          }))
        });
      }
    },
    removeIngredient: (state, action: PayloadAction<string>) => {
      console.log('🗑️ Удаляем ингредиент с id:', action.payload);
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

// Слайс заказа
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
    // Добавляем reducer для установки списка заказов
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

          // Добавляем новый заказ в список заказов
          state.orders.push(action.payload.order);
        }
      )
      .addCase(sendOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

// ======== Экспорт экшенов ========
export const { setCurrentTab } = ingredientsSlice.actions;
export const {
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} = constructorSlice.actions;
export const { openOrderModal, closeOrderModal, setOrders } =
  orderSlice.actions;

// Обновите объединение редьюсеров
export const rootReducer = combineReducers({
  ingredients: ingredientsSlice.reducer,
  burgerConstructor: constructorSlice.reducer, // Изменено
  order: orderSlice.reducer
});
