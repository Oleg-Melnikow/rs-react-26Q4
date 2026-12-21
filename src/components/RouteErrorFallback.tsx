import { isRouteErrorResponse, useRouteError } from 'react-router';
import styles from './RouteErrorFallback.module.css';
import { LinkButton } from './LinkButton/LinkButton';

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
    <div role="alert" className={styles.container}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.message}>{message}</p>
      <LinkButton path="/characters?page=1" />
    </div>
  );
}
