import { NavLink, Outlet } from 'react-router';

const navLinks = [
  { to: '/characters?page=1', label: 'Characters' },
  { to: '/about', label: 'About' },
];

const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'nav-link active' : 'nav-link';

export function Layout() {
  return (
    <>
      <header className="header">
        <nav aria-label="Main navigation" className="navigation">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} className={getNavLinkClassName}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </>
  );
}
