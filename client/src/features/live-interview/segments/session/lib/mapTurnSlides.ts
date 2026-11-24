import { GallerySlide } from '@/shared/lib/gallery';

import { LiveTurn } from '../../../types/LiveTurn';

export const mapTurnSlides = (
  turns?: (LiveTurn & { imageUrl: string })[] | null,
): GallerySlide[] =>
  turns?.map((turn) => ({ src: turn.imageUrl, caption: turn.question })) ?? [];
