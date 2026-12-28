import { fireEvent, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Layout } from '../Layout/Layout';
import { AboutPage } from '../../pages/AboutPage';
import { CatalogPage } from '../../pages/CatalogPage';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { setStorageError } from '../../store/slices/cartSlice';
import { renderWithProviders } from '../../test/renderWithProviders';
import type { Product } from '../../types/shop';
import { RouteErrorFallback } from '../RouteErrorFallback/RouteErrorFallback';

const sampleProducts: Product[] = [
  {
    id: 10,
    title: 'Canvas Backpack',
    price: 50,
    description: 'Durable everyday bag',
    category: 'bags',
    image: 'https://example.com',
  },
];

function renderAppAt(initialPath = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <Layout />,
        errorElement: <RouteErrorFallback />,
        children: [
          { index: true, element: <CatalogPage /> },
          { path: 'about', element: <AboutPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  );

  return renderWithProviders(<RouterProvider router={router} />);
}

describe('Shop catalog and cart flow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads products, adds item to cart, and updates quantities in CartFlyout', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(sampleProducts),
    } as Response);

    const { store } = renderAppAt('/');

    const addButton = await screen.findByRole('button', {
      name: /add to cart/iu,
    });
    fireEvent.click(addButton);

    expect(screen.getByRole('button', { name: /in cart \(1\)/iu })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /open cart, 1 items/iu }));
    expect(screen.getByRole('heading', { name: /cart \(1\)/iu })).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /increase quantity of canvas backpack/iu,
      }),
    );
    expect(screen.getAllByText('$100.00')).toHaveLength(2);

    store.dispatch(setStorageError(true));
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not be saved/iu);

    fireEvent.click(
      screen.getByRole('button', {
        name: /remove canvas backpack from cart/iu,
      }),
    );
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });

  it('renders NotFoundPage on unknown routes', () => {
    renderAppAt('/non-existent-route');
    expect(screen.getByRole('heading', { name: /page not found/iu })).toBeInTheDocument();
  });
});
