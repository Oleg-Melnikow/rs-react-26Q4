import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { loadCartFromStorage, saveCartToStorage } from './cartStorage';
import cartReducer, { setStorageError } from './slices/cartSlice';
import productsReducer from './slices/productsSlice';

const rootReducer = combineReducers({
  products: productsReducer,
  cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

export const store = createAppStore({
  cart: {
    items: loadCartFromStorage(),
    storageError: false,
  },
});

let previousCartItems = store.getState().cart.items;

store.subscribe(() => {
  const currentCartItems = store.getState().cart.items;
  if (currentCartItems !== previousCartItems) {
    previousCartItems = currentCartItems;
    const isSaved = saveCartToStorage(currentCartItems);
    const hasError = store.getState().cart.storageError;
    if (hasError !== !isSaved) {
      store.dispatch(setStorageError(!isSaved));
    }
  }
});

export type AppStore = typeof store;
export type AppDispatch = AppStore['dispatch'];
