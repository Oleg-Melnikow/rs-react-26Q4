import { Navigate, type RouteObject } from 'react-router';
import { Layout } from '../components/Layout';
import { RouteErrorFallback } from '../components/RouteErrorFallback';
import { AboutPage } from '../pages/AboutPage';
import { CharacterDetails } from '../pages/CharacterDetails';
import { CharactersPage } from '../pages/CharactersPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <Navigate to="/characters?page=1" replace />,
      },
      {
        path: 'characters',
        element: <CharactersPage />,
        children: [
          {
            path: ':id',
            element: <CharacterDetails />,
            errorElement: <RouteErrorFallback />,
          },
        ],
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
];
