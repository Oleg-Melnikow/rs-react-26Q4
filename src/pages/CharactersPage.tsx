import { Outlet } from 'react-router';
import { CharactersList } from '../components/CharactersList/CharactersList';
import { Pagination } from '../components/Pagination/Pagination';
import { SearchForm } from '../components/SearchForm/SearchForm';
import { useCharactersSearch } from '../hooks/useCharactersSearch';
import styles from './CharactersPage.module.css';
import { Loader } from '../components/Loader/Loader';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';

export function CharactersPage() {
  const {
    characters,
    currentPage,
    currentSearch,
    error,
    isLoading,
    setPage,
    setSearch,
    totalPages,
  } = useCharactersSearch();

  const renderContent = () => {
    if (isLoading) {
      return <Loader label="Loading characters..." />;
    }
    if (error) {
      return <StatusMessage message={error} variant="error" />;
    }
    if (characters.length === 0) {
      return <StatusMessage message="No characters found." />;
    }

    return (
      <>
        <CharactersList characters={characters} />
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </>
    );
  };

  return (
    <div className={styles.catalog}>
      <section className={styles.list}>
        <h1>Character Catalog</h1>

        <SearchForm key={currentSearch} initialQuery={currentSearch} onSearch={setSearch} />

        {renderContent()}
      </section>

      <aside className={styles.details}>
        <Outlet />
      </aside>
    </div>
  );
}
