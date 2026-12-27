import { Link } from 'react-router';
import styles from './LinkButton.module.css';

interface BackToCatalogLinkProps {
  label?: string;
  path: string;
}

export function LinkButton({ label = 'Back to Catalog', path }: BackToCatalogLinkProps) {
  return (
    <Link to={path} className={styles.link}>
      {label}
    </Link>
  );
}
