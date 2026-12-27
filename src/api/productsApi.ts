import type { Product } from '../types/shop';

const PRODUCTS_API_URL = 'https://fakestoreapi.com';

function isAbortError(error: unknown): error is DOMException {
  return error instanceof DOMException && error.name === 'AbortError';
}

function formatNetworkError(error: unknown): Error {
  if (isAbortError(error)) {
    return error;
  }

  return new Error(
    'Unable to load products. Please check your internet connection and try again.',
    { cause: error },
  );
}

function isProduct(item: unknown): item is Product {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const candidate = item as Record<string, unknown>;

  return (
    typeof candidate.id === 'number' &&
    Number.isInteger(candidate.id) &&
    candidate.id > 0 &&
    typeof candidate.title === 'string' &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    typeof candidate.description === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.image === 'string'
  );
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  let response: Response;

  try {
    response = await fetch(`${PRODUCTS_API_URL}/products`, { signal });
  } catch (error) {
    throw formatNetworkError(error);
  }

  if (!response.ok) {
    throw new Error(
      `Server responded with an error (status ${response.status}). Please try again later.`,
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }

    throw new Error('Server returned an unreadable response. Please try again later.', {
      cause: error,
    });
  }

  if (!Array.isArray(data) || !data.every((item) => isProduct(item))) {
    throw new TypeError('Received invalid product data from the server.');
  }

  return data;
}
