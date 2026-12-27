import type { CartItem } from '../../types/shop';
import { Button } from '../Button/Button';
import styles from './Cart.module.css';

interface CartItemRowProps {
  item: CartItem;
  onIncrement: (productId: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
}

export function CartItemRow({ item, onIncrement, onDecrement, onRemove }: CartItemRowProps) {
  const { product, quantity } = item;
  const lineTotal = Math.round(product.price * quantity * 100) / 100;

  return (
    <li className={styles.itemRow}>
      <img src={product.image} alt={product.title} className={styles.itemImage} />

      <div className={styles.itemInfo}>
        <h3 className={styles.itemTitle}>{product.title}</h3>
        <span className={styles.itemPrice}>${lineTotal.toFixed(2)}</span>

        <div className={styles.controls}>
          <Button
            label="−"
            size="sm"
            variant="secondary"
            onClick={() => onDecrement(product.id)}
            aria-label={`Decrease quantity of ${product.title}`}
          />
          <span className={styles.quantity}>{quantity}</span>
          <Button
            label="+"
            size="sm"
            variant="secondary"
            onClick={() => onIncrement(product.id)}
            aria-label={`Increase quantity of ${product.title}`}
          />
          <Button
            label="Remove"
            size="sm"
            variant="danger"
            className={styles.removeButton}
            onClick={() => onRemove(product.id)}
            aria-label={`Remove ${product.title} from cart`}
          />
        </div>
      </div>
    </li>
  );
}
