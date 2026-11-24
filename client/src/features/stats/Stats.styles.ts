import { tv } from 'tailwind-variants';

export const statsStyles = tv({
  slots: {
    root: 'mx-auto flex w-full max-w-5xl flex-col gap-5 py-6',
    title: 'text-2xl font-semibold tracking-title text-gray-900',
    section: 'flex flex-col gap-3',
    sectionTitle: 'text-lg font-semibold tracking-title text-gray-900',
    header: 'flex items-center justify-between gap-3',
    yearTrigger: `
      flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200
      bg-white px-3 py-1.5 text-sm font-medium text-gray-900 tabular-nums
      transition-colors hover:bg-gray-50
    `,
    yearChevron: 'rotate-90 text-gray-400 transition-transform',
  },
  variants: {
    opened: {
      true: { yearChevron: '-rotate-90' },
    },
  },
});
