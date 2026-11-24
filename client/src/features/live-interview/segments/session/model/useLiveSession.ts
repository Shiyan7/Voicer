import { createMemo, createSignal, mapArray } from 'solid-js';

import { openGallery } from '@/shared/lib/gallery';

import { toLiveTurnView } from '../../../lib/toLiveTurnView';
import { hasTurnImage } from '../lib/hasTurnImage';
import { mapTurnSlides } from '../lib/mapTurnSlides';
import { LiveSessionDeps } from '../types/LiveSessionDeps';

export function useLiveSession(deps: LiveSessionDeps) {
  const [expanded, setExpanded] = createSignal(new Set<string>());

  const turnViews = mapArray(
    () => deps.turns,
    (turn) => createMemo(() => toLiveTurnView(turn, expanded().has(turn.id))),
  );

  const isEmpty = () => deps.turns.length === 0;

  const toggleDetails = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const imageTurns = () => deps.turns.filter(hasTurnImage);

  const openImage = (id: string) => {
    const turns = imageTurns();
    openGallery(
      mapTurnSlides(turns),
      turns.findIndex((turn) => turn.id === id),
    );
  };

  return {
    turnViews,
    isEmpty,
    toggleDetails,
    openImage,
  };
}
