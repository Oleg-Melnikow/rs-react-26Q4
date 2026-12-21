import styles from './NotFoundPage.module.css';
import { LinkButton } from '../components/LinkButton/LinkButton';

export function NotFoundPage() {
  return (
    <section className={styles.container}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Page Not Found</h1>
      <p className={styles.description}>
        The page you are looking for does not exist or has been moved.
      </p>
      <LinkButton path="/characters?page=1" />
    </section>
  );
}
