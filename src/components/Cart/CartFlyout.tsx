import type { CartItem } from '../../types/shop';
import { CartItemRow } from './CartItemRow';
import styles from './Cart.module.css';
import { Button } from '../Button/Button';

interface CartFlyoutProps {
  isOpen: boolean;
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  onClose: () => void;
  onIncrement: (productId: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
}

export function CartFlyout({
  isOpen,
  items,
  totalCount,
  totalPrice,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
}: CartFlyoutProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <aside className={styles.flyout} aria-label="Shopping cart">
      <div className={styles.flyoutHeader}>
        <h2 className={styles.flyoutTitle}>Cart ({totalCount})</h2>
        <Button label="✕" size="sm" variant="ghost" onClick={onClose} aria-label="Close cart" />
      </div>

      {items.length === 0 ? (
        <p className={styles.emptyMessage}>Your cart is empty.</p>
      ) : (
        <>
          <ul className={styles.itemList}>
            {items.map((item) => (
              <CartItemRow
                key={item.product.id}
                item={item}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onRemove={onRemove}
              />
            ))}
          </ul>

          <div className={styles.flyoutFooter}>
            <div className={styles.totalRow}>
              <span>Total:</span>
              <strong>${totalPrice.toFixed(2)}</strong>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
