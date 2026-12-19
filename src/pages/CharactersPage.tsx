import { Link, Outlet, useLocation } from 'react-router';

export function CharactersPage() {
  const location = useLocation();

  return (
    <div className="catalog-container">
      <section className="catalog-list">
        <h1>Character Catalog</h1>
        <p>List will be loaded here.</p>
        {/* Временная ссылка для проверки работы вложенного Outlet */}
        <Link to={`1${location.search}`}>Open sample character #1</Link>
      </section>

      <aside className="catalog-details">
        <Outlet />
      </aside>
    </div>
  );
}
