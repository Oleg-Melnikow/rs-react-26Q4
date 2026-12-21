import styles from './AboutPage.module.css';

interface ExternalMetaItem {
  label: string;
  href: string;
  text: string;
}

const features = [
  'URL-driven pagination and search synchronized via query parameters',
  'Master-detail character view rendered inside a nested Outlet',
  'Graceful handling of loading states, empty searches, and API errors',
  'Dedicated 404 page and route error boundaries',
];

const metaItems: ExternalMetaItem[] = [
  {
    label: 'Author',
    href: 'https://github.com/Oleg-Melnikow',
    text: 'Oleg Melnikov',
  },
  {
    label: 'Course',
    href: 'https://rs.school/courses/reactjs',
    text: 'RS School React Course',
  },
];

function ExternalMetaLink({ label, href, text }: ExternalMetaItem) {
  return (
    <p>
      <strong>{label}:</strong>{' '}
      <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
        {text}
      </a>
    </p>
  );
}

export function AboutPage() {
  return (
    <section className={styles.container}>
      <h1 className={styles.title}>About</h1>
      <p className={styles.description}>
        Character Catalog is a single-page application built with React, TypeScript, and React
        Router using the public Rick and Morty API.
      </p>

      <h2 className={styles.subtitle}>Key Features</h2>
      <ul className={styles.features}>
        {features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>

      <div className={styles.meta}>
        {metaItems.map((item) => (
          <ExternalMetaLink key={item.label} {...item} />
        ))}
      </div>
    </section>
  );
}
