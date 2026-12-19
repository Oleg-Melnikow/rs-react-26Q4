import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function RouteErrorFallback() {
  const error = useRouteError();

  let title = 'Route Error';
  let message = 'An unexpected error occurred while rendering this route.';

  if (isRouteErrorResponse(error)) {
    title = `Route Error (${error.status})`;
    message = error.statusText || message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div role="alert">
      <h2>{title}</h2>
      <p>{message}</p>
      <Link to="/characters?page=1">Back to catalog</Link>
    </div>
  );
}
