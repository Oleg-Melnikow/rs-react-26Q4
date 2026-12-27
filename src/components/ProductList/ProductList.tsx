import type { Product } from '../../types/shop';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './ProductList.module.css';

interface ProductListProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  getQuantityInCart: (productId: number) => number;
  onAddToCart: (product: Product) => void;
}

export function ProductList({
  products,
  isLoading,
  error,
  getQuantityInCart,
  onAddToCart,
}: ProductListProps) {
  if (isLoading) {
    return <output className={styles.statusMessage}>Loading products...</output>;
  }

  if (error) {
    return (
      <div className={styles.errorMessage} role="alert">
        {error}
      </div>
    );
  }

  if (products.length === 0) {
    return <div className={styles.statusMessage}>No products available.</div>;
  }

  return (
    <section className={styles.grid} aria-label="Product catalog">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={getQuantityInCart(product.id)}
          onAddToCart={onAddToCart}
        />
      ))}
    </section>
  );
}
