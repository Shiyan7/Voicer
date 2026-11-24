import { tv } from 'tailwind-variants';

export const activityChartStyles = tv({
  slots: {
    root: 'rounded-2xl border border-gray-200 bg-white px-6 py-5',
    header: 'flex flex-wrap items-center justify-between gap-3',
    heading: 'flex flex-col gap-0.5',
    title: 'text-[15px] font-semibold text-gray-900',
    subtitle: 'text-[13px] text-gray-500 tabular-nums',
    controls: 'flex flex-wrap items-center gap-2',
    plot: 'relative mt-5 h-40',
    bars: 'flex h-full items-end',
    column: 'flex h-full min-w-0 flex-1 cursor-default items-end px-[1px]',
    bar: `
      w-full rounded-t-[3px] transition-[height,background-color,filter]
      duration-300 hover:brightness-110
    `,
    average: `
      pointer-events-none absolute inset-x-0 border-t border-dashed
      border-gray-400
    `,
    axis: 'mt-1.5 flex text-[11px] text-gray-400',
    axisLabel: 'min-w-0 flex-1 overflow-visible whitespace-nowrap',
    tooltip: `
      pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full
      -mt-2 flex flex-col whitespace-nowrap rounded-lg bg-gray-900 px-2.5
      py-1.5 text-xs text-white shadow-lg
    `,
    tooltipTitle: 'font-medium',
    tooltipText: 'text-gray-300 tabular-nums',
  },
  variants: {
    level: {
      1: { bar: 'bg-heat-1' },
      2: { bar: 'bg-heat-2' },
      3: { bar: 'bg-heat-3' },
      4: { bar: 'bg-heat-4' },
    },
    future: {
      true: { bar: 'opacity-40' },
    },
    month: {
      true: { axisLabel: 'text-center', column: 'px-1' },
    },
    loading: {
      true: { bars: 'animate-pulse' },
    },
  },
});
