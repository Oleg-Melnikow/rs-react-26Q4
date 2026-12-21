import styles from './Loader.module.css';

interface LoaderProps {
  label?: string;
}

export function Loader({ label = 'Loading...' }: LoaderProps) {
  return (
    <output className={styles.loader}>
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </output>
  );
}
