import { useEffect, useState } from 'react';
import { fetchCharacterById, type Character } from '../api/characters';

interface DetailsState {
  settledId: string | null;
  character: Character | null;
  error: string | null;
}

const INITIAL_STATE: DetailsState = {
  settledId: null,
  character: null,
  error: null,
};

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Failed to load character details';
}

export function useCharacterDetails(id: string | undefined) {
  const targetId = id ?? null;
  const [state, setState] = useState<DetailsState>(INITIAL_STATE);

  useEffect(() => {
    if (targetId === null) {
      return;
    }

    const controller = new AbortController();
    fetchCharacterById(targetId, controller.signal)
      .then((character) => setState({ settledId: targetId, character, error: null }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setState({
          settledId: targetId,
          character: null,
          error: getErrorMessage(err),
        });
      });

    return () => controller.abort();
  }, [targetId]);

  const isLoading = targetId !== null && state.settledId !== targetId;

  return {
    character: isLoading ? null : state.character,
    error: isLoading ? null : state.error,
    isLoading,
  };
}
