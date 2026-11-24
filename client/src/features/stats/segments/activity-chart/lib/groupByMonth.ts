import type { StatsCalendarDayOutput } from '@schema';

import { date } from '@/shared/lib/time';

import { ActivityBucket } from '../types/ActivityBucket';

export const groupByMonth = (
  year: number,
  days: StatsCalendarDayOutput[],
): ActivityBucket[] => {
  const now = date();

  return Array.from({ length: 12 }, (_, month) => {
    const start = date(new Date(year, month, 1));
    const prefix = start.format('YYYY-MM');
    const monthDays = days.filter((day) => day.date.startsWith(prefix));

    return {
      key: prefix,
      axisLabel: start.format('MMM'),
      rangeLabel: start.format('MMMM YYYY'),
      count: monthDays.reduce((sum, day) => sum + day.count, 0),
      durationSec: monthDays.reduce((sum, day) => sum + day.durationSec, 0),
      isFuture: start.isAfter(now, 'month'),
    };
  });
};
