import { useLocation, useNavigate, useParams } from 'react-router';

export function CharacterDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const handleClose = () => {
    navigate({ pathname: '/characters', search: location.search });
  };

  return (
    <div className="details-panel">
      <button type="button" onClick={handleClose}>
        Close
      </button>
      <h2>Character #{id}</h2>
      <p>Details will appear here.</p>
    </div>
  );
}
