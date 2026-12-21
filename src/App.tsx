import { createBrowserRouter, RouterProvider } from 'react-router';
import { routes } from './router/routes';
import './App.css';

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});

export function App() {
  return <RouterProvider router={router} />;
}
