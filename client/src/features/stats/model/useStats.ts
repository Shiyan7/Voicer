import { createSignal } from 'solid-js';

import { getTimeZone } from '@/shared/lib/time';

import { statsSummaryQuery } from '../api/statsSummaryQuery';
import { statsYearQuery } from '../api/statsYearQuery';
import { mapYearOptions } from '../lib/mapYearOptions';

export const useStats = () => {
  const timeZone = getTimeZone();

  const [year, setYear] = createSignal(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = createSignal<string | null>(null);

  const [summary] = statsSummaryQuery(() => ({ input: { timeZone } }));
  const [yearStats] = statsYearQuery(() => ({
    input: { year: year(), timeZone },
  }));

  const selectYear = (value: number) => {
    setYear(value);
    setSelectedDate(null);
  };

  const yearOptions = () => mapYearOptions(summary.data?.statsSummary.years);

  const toggleDate = (date: string) =>
    setSelectedDate((current) => (current === date ? null : date));

  const days = () => yearStats.data?.statsYear.days ?? [];

  const sources = () => yearStats.data?.statsYear.sources ?? [];

  return {
    days,
    sources,
    year,
    summary: () => summary.data?.statsSummary,
    isYearLoading: () => yearStats.fetching,
    selectedDate,
    yearOptions,
    selectYear,
    toggleDate,
  };
};
