import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'secondary' | 'primary';
}

export function Button({
  label,
  variant = 'secondary',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  const buttonClassName = `${styles.button} ${styles[variant]} ${className}`.trim();

  return (
    <button type={type} className={buttonClassName} {...props}>
      {label}
    </button>
  );
}
