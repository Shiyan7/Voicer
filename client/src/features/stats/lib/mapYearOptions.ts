import type { DropdownOption } from '@/shared/ui/dropdown';

export const mapYearOptions = (
  years?: number[] | null,
): DropdownOption<number>[] =>
  years?.map((year) => ({ label: String(year), value: year })) ?? [];
