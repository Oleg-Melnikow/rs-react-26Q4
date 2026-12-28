import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadProducts } from '../store/slices/productsSlice';
import { ProductList } from '../components/ProductList/ProductList';

export function CatalogPage() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.products);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(loadProducts());
    }
  }, [dispatch, status]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <h2>Products</h2>
      <ProductList
        products={items}
        isLoading={status === 'idle' || status === 'loading'}
        error={error}
      />
    </div>
  );
}
