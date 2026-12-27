import { useState } from 'react';
import { Outlet } from 'react-router';
import { CartFlyout } from '../Cart/CartFlyout';
import { Header } from '../Header/Header';

export function Layout() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div>
      <Header totalItems={0} onOpenCart={() => setIsCartOpen(true)} />
      <main>
        <Outlet />
      </main>
      <CartFlyout
        isOpen={isCartOpen}
        items={[]}
        totalCount={0}
        totalPrice={0}
        onClose={() => setIsCartOpen(false)}
        onIncrement={() => {}}
        onDecrement={() => {}}
        onRemove={() => {}}
      />
    </div>
  );
}
