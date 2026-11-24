import { GallerySlide } from '@/shared/lib/gallery';

import { ScreenshotView } from '../types/ScreenshotView';

export const mapScreenshotSlides = (
  screenshots?: ScreenshotView[] | null,
): GallerySlide[] =>
  screenshots?.map((screenshot) => ({
    src: screenshot.url,
    thumbSrc: screenshot.thumbUrl,
    caption: screenshot.timeLabel,
  })) ?? [];
