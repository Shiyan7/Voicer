import { tv } from 'tailwind-variants';

export const sourcesStyles = tv({
  slots: {
    root: 'rounded-2xl border border-gray-200 bg-white px-6 py-5',
    title: 'text-[15px] font-semibold text-gray-900',
    list: 'mt-4 flex flex-col gap-3',
    row: 'flex flex-col gap-1.5',
    meta: 'flex items-baseline justify-between gap-3 text-[13px]',
    label: 'flex min-w-0 items-center gap-2 truncate font-medium text-gray-900',
    dot: 'size-2 shrink-0 rounded-full',
    numbers: 'shrink-0 text-gray-500 tabular-nums',
    track: 'h-2 overflow-hidden rounded-full bg-heat-0',
    bar: 'h-full rounded-full',
    empty: 'py-6 text-center text-sm text-gray-400',
  },
  variants: {
    tone: {
      1: { bar: 'bg-sky-500', dot: 'bg-sky-500' },
      2: { bar: 'bg-violet-500', dot: 'bg-violet-500' },
      3: { bar: 'bg-emerald-500', dot: 'bg-emerald-500' },
      4: { bar: 'bg-amber-500', dot: 'bg-amber-500' },
      5: { bar: 'bg-rose-500', dot: 'bg-rose-500' },
      6: { bar: 'bg-slate-500', dot: 'bg-slate-500' },
    },
  },
});
