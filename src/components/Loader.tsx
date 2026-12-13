interface LoaderProps {
  label?: string;
}

export function Loader({ label = 'Loading...' }: LoaderProps) {
  return (
    <output className="loader">
      <span className="loader-spinner" aria-hidden="true" />
      <span>{label}</span>
    </output>
  );
}
