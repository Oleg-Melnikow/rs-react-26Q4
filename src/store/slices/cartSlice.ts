import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, Product } from '../../types/shop';

export interface CartState {
  items: Record<number, CartItem>;
  storageError: boolean;
}

const initialState: CartState = {
  items: {},
  storageError: false,
};

const selectItemsMap = (state: CartState) => state.items;

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<Product>) {
      const product = action.payload;
      const existing = state.items[product.id];

      if (existing) {
        existing.quantity += 1;
      } else {
        state.items[product.id] = { product, quantity: 1 };
      }
    },
    incrementQuantity(state, action: PayloadAction<number>) {
      const existing = state.items[action.payload];
      if (existing) {
        existing.quantity += 1;
      }
    },
    decrementQuantity(state, action: PayloadAction<number>) {
      const id = action.payload;
      const existing = state.items[id];

      if (!existing) {
        return;
      }

      if (existing.quantity > 1) {
        existing.quantity -= 1;
      } else {
        delete state.items[id];
      }
    },
    removeItem(state, action: PayloadAction<number>) {
      delete state.items[action.payload];
    },
    clearCart(state) {
      state.items = {};
    },
    setStorageError(state, action: PayloadAction<boolean>) {
      state.storageError = action.payload;
    },
  },
  selectors: {
    selectCartItems: createSelector([selectItemsMap], (itemsMap) => Object.values(itemsMap)),
    selectItemQuantity: (state, productId: number) => state.items[productId]?.quantity ?? 0,
    selectTotalCount: createSelector([selectItemsMap], (itemsMap) =>
      Object.values(itemsMap).reduce((sum, item) => sum + item.quantity, 0),
    ),
    selectTotalPrice: createSelector([selectItemsMap], (itemsMap) => {
      const rawTotal = Object.values(itemsMap).reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      );
      return Math.round(rawTotal * 100) / 100;
    }),
    selectStorageError: (state) => state.storageError,
  },
});

export const {
  addItem,
  incrementQuantity,
  decrementQuantity,
  removeItem,
  clearCart,
  setStorageError,
} = cartSlice.actions;

export const {
  selectCartItems,
  selectItemQuantity,
  selectTotalCount,
  selectTotalPrice,
  selectStorageError,
} = cartSlice.selectors;

export default cartSlice.reducer;
