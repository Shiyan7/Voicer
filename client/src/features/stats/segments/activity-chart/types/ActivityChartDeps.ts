import type { StatsCalendarDayOutput } from '@schema';

export interface ActivityChartDeps {
  year: number;
  days: StatsCalendarDayOutput[];
  isLoading: boolean;
}
