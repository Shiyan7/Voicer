import type { StatsCalendarDayOutput } from '@schema';

export const indexDays = (days: StatsCalendarDayOutput[]) =>
  new Map(days.map((day) => [day.date, day]));
