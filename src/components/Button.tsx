import type { ComponentPropsWithoutRef } from 'react';

interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  label: string;
}

export function Button({ type = 'button', label, ...rest }: ButtonProps) {
  return (
    <button type={type} {...rest}>
      {label}
    </button>
  );
}
