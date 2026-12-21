import { NavLink, Outlet } from 'react-router';
import styles from './Layout.module.css';

const navLinks = [
  { to: '/characters?page=1', label: 'Characters' },
  { to: '/about', label: 'About' },
];

const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.link} ${styles.active}` : styles.link;

export function Layout() {
  return (
    <>
      <header className={styles.header}>
        <nav aria-label="Main navigation" className={styles.nav}>
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} className={getNavLinkClassName}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
