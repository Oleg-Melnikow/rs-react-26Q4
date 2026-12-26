import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.logo}>Mini-Shop</h1>
      <ThemeToggle />
    </header>
  );
}
