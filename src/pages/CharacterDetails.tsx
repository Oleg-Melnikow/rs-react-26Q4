import { useLocation, useNavigate, useParams } from 'react-router';
import type { Character } from '../api/characters';
import { Button } from '../components/Button/Button';
import { Loader } from '../components/Loader/Loader';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';
import { useCharacterDetails } from '../hooks/useCharacterDetails';
import styles from './CharacterDetails.module.css';

interface CharacterCardDetailsProps {
  character: Character;
}

function CharacterCardDetails({ character }: CharacterCardDetailsProps) {
  const details = [
    { label: 'Status', value: character.status },
    { label: 'Species', value: character.species },
    { label: 'Gender', value: character.gender },
    { label: 'Origin', value: character.origin.name },
    { label: 'Location', value: character.location.name },
  ];

  return (
    <>
      <img src={character.image} alt={character.name} className={styles.avatar} />
      <h2 className={styles.title}>{character.name}</h2>
      <dl className={styles.infoList}>
        {details.map(({ label, value }) => (
          <div key={label} className={styles.infoRow}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function CharacterDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { character, error, isLoading } = useCharacterDetails(id);

  const handleClose = () => {
    navigate({ pathname: '/characters', search: location.search }, { replace: true });
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <Button label="Close" onClick={handleClose} />
      </div>
      {isLoading && <Loader label="Loading character details..." />}
      {!isLoading && (error || !character) && (
        <StatusMessage message={error ?? 'Character not found'} variant="error" />
      )}
      {!isLoading && character && <CharacterCardDetails character={character} />}
    </div>
  );
}
