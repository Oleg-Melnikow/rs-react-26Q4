import { Button } from '../Button/Button';
import styles from './Pagination.module.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className={styles.pagination}>
      <Button
        label="Previous"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
      />
      <span className={styles.info}>
        Page {currentPage} of {totalPages}
      </span>
      <Button
        label="Next"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
      />
    </nav>
  );
}
