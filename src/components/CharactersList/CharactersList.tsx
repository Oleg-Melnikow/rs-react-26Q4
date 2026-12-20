import { NavLink, useLocation } from 'react-router';
import type { Character } from '../../api/characters';
import styles from './CharactersList.module.css';

interface CharactersListProps {
  characters: Character[];
}

const getCardClassName = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.cardLink} ${styles.cardLinkActive}` : styles.cardLink;

export function CharactersList({ characters }: CharactersListProps) {
  const location = useLocation();

  return (
    <ul className={styles.list}>
      {characters.map((character) => (
        <li key={character.id}>
          <NavLink to={`${character.id}${location.search}`} className={getCardClassName}>
            <img
              src={character.image}
              alt={character.name}
              width={64}
              height={64}
              className={styles.avatar}
            />
            <div className={styles.info}>
              <h2 className={styles.name}>{character.name}</h2>
              <p className={styles.meta}>
                {character.status} — {character.species}
              </p>
            </div>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
