import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  decrementQuantity,
  incrementQuantity,
  removeItem,
  selectCartItems,
  selectTotalCount,
  selectTotalPrice,
  selectStorageError,
} from '../../store/slices/cartSlice';
import { Button } from '../Button/Button';
import styles from './Cart.module.css';
import { CartItemRow } from './CartItemRow';

interface CartFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartFlyout({ isOpen, onClose }: CartFlyoutProps) {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const totalCount = useAppSelector(selectTotalCount);
  const totalPrice = useAppSelector(selectTotalPrice);
  const storageError = useAppSelector(selectStorageError);

  if (!isOpen) {
    return null;
  }

  return (
    <aside className={styles.flyout} aria-label="Shopping cart">
      <div className={styles.flyoutHeader}>
        <h2 className={styles.flyoutTitle}>Cart ({totalCount})</h2>
        <Button label="✕" size="sm" variant="ghost" onClick={onClose} aria-label="Close cart" />
      </div>

      {storageError && (
        <p role="alert" className={styles.storageWarning}>
          Cart could not be saved to browser storage. Changes may be lost on reload.
        </p>
      )}
      {items.length === 0 ? (
        <p className={styles.emptyMessage}>Your cart is empty.</p>
      ) : (
        <>
          <ul className={styles.itemList}>
            {items.map((item) => (
              <CartItemRow
                key={item.product.id}
                item={item}
                onIncrement={(id) => dispatch(incrementQuantity(id))}
                onDecrement={(id) => dispatch(decrementQuantity(id))}
                onRemove={(id) => dispatch(removeItem(id))}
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
