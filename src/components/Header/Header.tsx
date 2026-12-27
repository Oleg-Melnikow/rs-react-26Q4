import { NavLink } from 'react-router';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import { CartTrigger } from './CartTrigger';
import styles from './Header.module.css';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { to: '/', label: 'Catalog', end: true },
  { to: '/about', label: 'About' },
];

interface HeaderProps {
  totalItems: number;
  onOpenCart: () => void;
}

export function Header({ totalItems, onOpenCart }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <h1 className={styles.logo}>Mini-Shop</h1>

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.activeLink}` : styles.link
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className={styles.actions}>
        <CartTrigger totalItems={totalItems} onOpenCart={onOpenCart} />
        <ThemeToggle />
      </div>
    </header>
  );
}
