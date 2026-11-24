import type { StatsCalendarDayOutput } from '@schema';

import { date, toDateKey } from '@/shared/lib/time';

import { ActivityBucket } from '../types/ActivityBucket';
import { indexDays } from './indexDays';

const formatRange = (start: ReturnType<typeof date>) => {
  const end = start.add(6, 'day');
  return start.month() === end.month()
    ? `${start.format('D')}–${end.format('D MMMM')}`
    : `${start.format('D MMM')} – ${end.format('D MMM')}`;
};

export const groupByWeek = (
  year: number,
  days: StatsCalendarDayOutput[],
): ActivityBucket[] => {
  const byDate = indexDays(days);
  const today = toDateKey();
  const yearStart = date(`${year}-01-01`);
  const yearEnd = date(`${year}-12-31`);
  const buckets: ActivityBucket[] = [];

  for (
    let start = yearStart.isoWeekday(1);
    !start.isAfter(yearEnd, 'day');
    start = start.add(1, 'week')
  ) {
    let count = 0;
    let durationSec = 0;

    for (let offset = 0; offset < 7; offset += 1) {
      const day = start.add(offset, 'day');
      if (day.year() !== year) continue;
      const stats = byDate.get(toDateKey(day));
      count += stats?.count ?? 0;
      durationSec += stats?.durationSec ?? 0;
    }

    const key = toDateKey(start);
    buckets.push({
      key,
      axisLabel: start.date() <= 7 ? start.add(6, 'day').format('MMM') : '',
      rangeLabel: formatRange(start),
      count,
      durationSec,
      isFuture: key > today,
    });
  }

  return buckets;
};
