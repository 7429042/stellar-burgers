import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TTabMode, TIngredient } from '@utils-types';
import { INITIAL_STATES } from '../utils/constants';
import { handleAsyncState, categorizeIngredients } from '../utils/helpers';
import { fetchIngredients } from '../thunks/ingredients.thunks';

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState: INITIAL_STATES.ingredients,
  reducers: {
    setCurrentTab: (state, action: PayloadAction<TTabMode>) => {
      state.currentTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, handleAsyncState.pending)
      .addCase(
        fetchIngredients.fulfilled,
        (state, action: PayloadAction<TIngredient[]>) => {
          state.loading = false;
          state.items = action.payload;
          const categorized = categorizeIngredients(action.payload);
          Object.assign(state, categorized);
        }
      )
      .addCase(fetchIngredients.rejected, handleAsyncState.rejected);
  }
});

export const { setCurrentTab } = ingredientsSlice.actions;
export default ingredientsSlice.reducer;
