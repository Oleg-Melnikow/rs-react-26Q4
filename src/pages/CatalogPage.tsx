import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/productsApi';
import { ProductList } from '../components/ProductList/ProductList';
import type { Product } from '../types/shop';

export function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchProducts(controller.signal);
        setProducts(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Failed to load products');
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <h2>Products</h2>
      <ProductList
        products={products}
        isLoading={isLoading}
        error={error}
        getQuantityInCart={() => 0}
        onAddToCart={() => {}}
      />
    </div>
  );
}
