import { createBrowserRouter } from 'react-router';
import { Layout } from '../components/Layout/Layout';
import { AboutPage } from '../pages/AboutPage';
import { CatalogPage } from '../pages/CatalogPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { RouteErrorFallback } from '../components/RouteErrorFallback/RouteErrorFallback';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      errorElement: <RouteErrorFallback />,
      children: [
        {
          index: true,
          element: <CatalogPage />,
        },
        {
          path: 'about',
          element: <AboutPage />,
        },
        {
          path: '*',
          element: <NotFoundPage />,
        },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  },
);
