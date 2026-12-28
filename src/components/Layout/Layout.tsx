import { useState } from 'react';
import { Outlet } from 'react-router';
import { useTheme } from '../../context/useTheme';
import { CartFlyout } from '../Cart/CartFlyout';
import { Header } from '../Header/Header';
import styles from './Layout.module.css';

export function Layout() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { storageError } = useTheme();

  return (
    <div>
      <Header onOpenCart={() => setIsCartOpen(true)} />
      {storageError && (
        <div role="alert" className={styles.storageBanner}>
          Browser storage is unavailable. Your selected theme works for this session, but will reset
          after reloading the page.
        </div>
      )}
      <main>
        <Outlet />
      </main>
      <CartFlyout isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
