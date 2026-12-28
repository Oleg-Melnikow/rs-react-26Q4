import type { CartItem, Product } from '../types/shop';

const CART_STORAGE_KEY = 'mini-shop-cart';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isValidProduct(rawProduct: unknown): rawProduct is Product {
  if (!isRecord(rawProduct)) {
    return false;
  }

  return (
    isPositiveInteger(rawProduct.id) &&
    typeof rawProduct.title === 'string' &&
    typeof rawProduct.price === 'number' &&
    Number.isFinite(rawProduct.price) &&
    typeof rawProduct.description === 'string' &&
    typeof rawProduct.category === 'string' &&
    typeof rawProduct.image === 'string'
  );
}

function isValidCartItem(rawItem: unknown): rawItem is CartItem {
  if (!isRecord(rawItem)) {
    return false;
  }

  return isPositiveInteger(rawItem.quantity) && isValidProduct(rawItem.product);
}

function extractValidCartItems(rawRecord: Record<string, unknown>): Record<number, CartItem> {
  const cartItems: Record<number, CartItem> = {};

  for (const [productIdKey, rawItem] of Object.entries(rawRecord)) {
    const productId = Number(productIdKey);

    if (
      isPositiveInteger(productId) &&
      isValidCartItem(rawItem) &&
      rawItem.product.id === productId
    ) {
      cartItems[productId] = rawItem;
    }
  }

  return cartItems;
}

export function loadCartFromStorage(): Record<number, CartItem> {
  try {
    const serializedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!serializedCart) {
      return {};
    }

    const parsedData: unknown = JSON.parse(serializedCart);
    if (!isRecord(parsedData)) {
      return {};
    }

    return extractValidCartItems(parsedData);
  } catch {
    return {};
  }
}

export function saveCartToStorage(cartItems: Record<number, CartItem>): boolean {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    return true;
  } catch {
    return false;
  }
}
