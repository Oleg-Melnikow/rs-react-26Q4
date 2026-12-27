import type { Product } from '../../types/shop';
import { Button } from '../Button/Button';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, quantityInCart, onAddToCart }: ProductCardProps) {
  const buttonLabel = quantityInCart > 0 ? `In Cart (${quantityInCart})` : 'Add to Cart';

  return (
    <article className={styles.card}>
      <div className={styles.imageWrapper}>
        <img src={product.image} alt={product.title} className={styles.image} loading="lazy" />
      </div>

      <div className={styles.content}>
        <span className={styles.category}>{product.category}</span>
        <h2 className={styles.title} title={product.title}>
          {product.title}
        </h2>
        <p className={styles.description}>{product.description}</p>
      </div>

      <div className={styles.footer}>
        <span className={styles.price}>${product.price.toFixed(2)}</span>

        <Button label={buttonLabel} variant="primary" onClick={() => onAddToCart(product)} />
      </div>
    </article>
  );
}
