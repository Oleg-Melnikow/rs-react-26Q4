import { useState } from 'react';
import { Button } from './Button';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Simulated dashboard crash');
  }

  return <Button onClick={() => setShouldThrow(true)} label="Simulate Error" />;
}
