import { describe, expect, it } from 'vitest';
import type { Product } from '../../types/shop';
import { createAppStore } from '../store';
import cartReducer, {
  addItem,
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeItem,
  selectCartItems,
  selectItemQuantity,
  selectStorageError,
  selectTotalCount,
  selectTotalPrice,
  setStorageError,
} from './cartSlice';

const mockProductA: Product = {
  id: 1,
  title: 'Mechanical Keyboard',
  price: 19.99,
  description: 'Compact tactile keyboard',
  category: 'electronics',
  image: 'https://example.com',
};

const mockProductB: Product = {
  id: 2,
  title: 'Wireless Mouse',
  price: 0.1,
  description: 'Ergonomic mouse',
  category: 'electronics',
  image: 'https://example.com',
};

describe('cartSlice reducers', () => {
  it('adds new items and increments quantity immutably', () => {
    const initial = cartReducer(undefined, { type: 'unknown' });
    const withOne = cartReducer(initial, addItem(mockProductA));
    const withTwo = cartReducer(withOne, addItem(mockProductA));

    expect(initial.items).toEqual({});
    expect(withOne.items[1]?.quantity).toBe(1);
    expect(withTwo.items[1]?.quantity).toBe(2);
  });

  it('increments, decrements, and removes item when quantity reaches zero', () => {
    let state = cartReducer(undefined, addItem(mockProductA));
    state = cartReducer(state, incrementQuantity(1));
    expect(state.items[1]?.quantity).toBe(2);

    state = cartReducer(state, decrementQuantity(1));
    expect(state.items[1]?.quantity).toBe(1);

    state = cartReducer(state, decrementQuantity(1));
    expect(state.items[1]).toBeUndefined();
    expect(cartReducer(state, decrementQuantity(999))).toEqual(state);
  });

  it('removes item directly, clears cart, and sets storageError', () => {
    let state = cartReducer(undefined, addItem(mockProductA));
    state = cartReducer(state, addItem(mockProductB));
    state = cartReducer(state, removeItem(1));

    expect(state.items[1]).toBeUndefined();
    expect(state.items[2]).toBeDefined();

    state = cartReducer(state, clearCart());
    expect(state.items).toEqual({});

    state = cartReducer(state, setStorageError(true));
    expect(state.storageError).toBe(true);
  });
});

describe('cartSlice selectors', () => {
  it('derives items list, counts, and rounded floating-point totals', () => {
    const store = createAppStore();
    store.dispatch(addItem(mockProductA));
    store.dispatch(addItem(mockProductA));
    store.dispatch(addItem(mockProductA));
    store.dispatch(addItem(mockProductB));

    const rootState = store.getState();

    expect(selectCartItems(rootState)).toHaveLength(2);
    expect(selectItemQuantity(rootState, 1)).toBe(3);
    expect(selectItemQuantity(rootState, 999)).toBe(0);
    expect(selectTotalCount(rootState)).toBe(4);
    expect(selectTotalPrice(rootState)).toBe(60.07);
    expect(selectStorageError(rootState)).toBe(false);
  });
});
