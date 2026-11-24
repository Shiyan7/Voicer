import { createMemo } from 'solid-js';

import { openGallery } from '@/shared/lib/gallery';
import { settingsRoot } from '@/shared/roots/settingsRoot';

import { mapScreenshotSlides } from '../lib/mapScreenshotSlides';
import { toEmptyHint } from '../lib/toEmptyHint';
import { toScreenshotView } from '../lib/toScreenshotView';
import { ScreenshotsDeps } from '../types/ScreenshotsDeps';

export const useScreenshots = (deps: ScreenshotsDeps) => {
  const items = createMemo(() => deps.screenshots.map(toScreenshotView));

  const slides = () => mapScreenshotSlides(items());

  const open = (index: number) => openGallery(slides(), index);

  const isEmpty = () => items().length === 0;

  const emptyHint = () => toEmptyHint(settingsRoot.screenshotIntervalSec);

  return { isEmpty, emptyHint, items, open };
};
