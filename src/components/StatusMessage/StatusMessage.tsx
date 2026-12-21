import styles from './StatusMessage.module.css';

interface StatusMessageProps {
  message: string;
  variant?: 'info' | 'error';
}

export function StatusMessage({ message, variant = 'info' }: StatusMessageProps) {
  const isError = variant === 'error';
  const className = isError ? `${styles.message} ${styles.error}` : styles.message;

  return (
    <p role={isError ? 'alert' : undefined} className={className}>
      {message}
    </p>
  );
}
