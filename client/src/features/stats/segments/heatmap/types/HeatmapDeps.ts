import type { StatsCalendarDayOutput } from '@schema';

export interface HeatmapDeps {
  year: number;
  days: StatsCalendarDayOutput[];
  selectedDate: string | null;
  isLoading: boolean;
  onSelect: (date: string) => void;
}
