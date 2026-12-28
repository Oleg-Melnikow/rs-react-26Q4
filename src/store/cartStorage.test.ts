import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from '../types/shop';
import { loadCartFromStorage, saveCartToStorage } from './cartStorage';

const validItem: CartItem = {
  product: {
    id: 1,
    title: 'Test Product',
    price: 25.5,
    description: 'Description',
    category: 'books',
    image: 'https://example.com',
  },
  quantity: 2,
};

describe('cartStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('saves and loads valid cart items', () => {
    const saved = saveCartToStorage({ 1: validItem });
    expect(saved).toBe(true);
    expect(loadCartFromStorage()).toEqual({ 1: validItem });
  });

  it('returns empty object when storage is empty or contains corrupted JSON', () => {
    expect(loadCartFromStorage()).toEqual({});

    localStorage.setItem('mini-shop-cart', '{broken-json');
    expect(loadCartFromStorage()).toEqual({});

    localStorage.setItem('mini-shop-cart', JSON.stringify([1, 2, 3]));
    expect(loadCartFromStorage()).toEqual({});
  });

  it('filters out invalid entries or mismatched product keys', () => {
    localStorage.setItem(
      'mini-shop-cart',
      JSON.stringify({
        1: validItem,
        2: { product: validItem.product, quantity: 1 },
        3: { product: { id: 3, price: 'not-a-number' }, quantity: 1 },
      }),
    );

    expect(loadCartFromStorage()).toEqual({ 1: validItem });
  });

  it('returns false when localStorage.setItem throws an error', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(saveCartToStorage({ 1: validItem })).toBe(false);
  });
});
