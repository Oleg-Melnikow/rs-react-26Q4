import styles from './Header.module.css';

interface CartTriggerProps {
  totalItems: number;
  onOpenCart: () => void;
}

export function CartTrigger({ totalItems, onOpenCart }: CartTriggerProps) {
  return (
    <button
      type="button"
      className={styles.cartButton}
      onClick={onOpenCart}
      aria-label={`Open cart, ${totalItems} items`}
    >
      <svg
        className={styles.bagIcon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 7h12l1 13H5L6 7z" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      </svg>

      <span className={styles.badge} aria-hidden="true">
        {totalItems}
      </span>
    </button>
  );
}
