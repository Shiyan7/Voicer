import { Tab } from '@/shared/ui/tabs';

import { toIntervalLabel } from './toIntervalLabel';

export const mapIntervalTabs = (
  intervals?: readonly number[] | null,
): Tab<number>[] =>
  intervals?.map((seconds) => ({
    label: toIntervalLabel(seconds),
    value: seconds,
  })) ?? [];
