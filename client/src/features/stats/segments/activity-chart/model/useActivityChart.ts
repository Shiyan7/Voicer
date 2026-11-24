import { createMemo, createSignal } from 'solid-js';

import { i18n } from '@/shared/i18n';
import { formatDuration } from '@/shared/lib/time';

import { pluralize } from '../../../lib/pluralize';
import { MIN_BAR_PERCENT } from '../config/MIN_BAR_PERCENT';
import { getBarLevel } from '../lib/getBarLevel';
import { getBucketValue } from '../lib/getBucketValue';
import { groupByMonth } from '../lib/groupByMonth';
import { groupByWeek } from '../lib/groupByWeek';
import { ActivityBucket } from '../types/ActivityBucket';
import { ActivityChartDeps } from '../types/ActivityChartDeps';
import { ActivityMetric } from '../types/ActivityMetric';
import { ActivityPeriod } from '../types/ActivityPeriod';
import { ActivityTooltip } from '../types/ActivityTooltip';

export const useActivityChart = (deps: ActivityChartDeps) => {
  const [period, setPeriod] = createSignal<ActivityPeriod>('week');
  const [metric, setMetric] = createSignal<ActivityMetric>('count');
  const [tooltip, setTooltip] = createSignal<ActivityTooltip | null>(null);

  const isMonth = () => period() === 'month';

  const buckets = createMemo(() =>
    isMonth()
      ? groupByMonth(deps.year, deps.days)
      : groupByWeek(deps.year, deps.days),
  );

  const maxValue = createMemo(() =>
    Math.max(0, ...buckets().map((bucket) => getBucketValue(bucket, metric()))),
  );

  const average = createMemo(() => {
    const past = buckets().filter((bucket) => !bucket.isFuture);
    if (!past.length) return 0;
    const total = past.reduce(
      (sum, bucket) => sum + getBucketValue(bucket, metric()),
      0,
    );
    return total / past.length;
  });

  const toPercent = (value: number) =>
    maxValue() ? (value / maxValue()) * 100 : 0;

  const barHeight = (bucket: ActivityBucket) => {
    const value = getBucketValue(bucket, metric());
    return value ? `${Math.max(MIN_BAR_PERCENT, toPercent(value))}%` : '0%';
  };

  const barLevel = (bucket: ActivityBucket) =>
    getBarLevel(getBucketValue(bucket, metric()), maxValue());

  const averageOffset = () => `${toPercent(average())}%`;

  const hasAverage = () => average() > 0;

  const formatValue = (value: number) =>
    metric() === 'count'
      ? pluralize('stats.calls', Math.round(value))
      : formatDuration(value);

  const averageLabel = () =>
    i18n.t(
      period() === 'week'
        ? 'stats.activity.avg_week'
        : 'stats.activity.avg_month',
      { value: formatValue(average()) },
    );

  const periodTabs = () => [
    { label: i18n.t('stats.activity.weeks'), value: 'week' as const },
    { label: i18n.t('stats.activity.months'), value: 'month' as const },
  ];

  const metricTabs = () => [
    { label: i18n.t('stats.activity.calls'), value: 'count' as const },
    { label: i18n.t('stats.activity.hours'), value: 'duration' as const },
  ];

  const showTooltip = (bucket: ActivityBucket, event: MouseEvent) => {
    const column = event.currentTarget as HTMLElement;
    const bar = column.firstElementChild as HTMLElement;
    setTooltip({
      title: bucket.rangeLabel,
      text: bucket.count
        ? `${pluralize('stats.calls', bucket.count)} · ${formatDuration(bucket.durationSec)}`
        : i18n.t('stats.no_calls'),
      left: bar.offsetLeft + bar.offsetWidth / 2,
      top: bar.offsetTop,
    });
  };

  const hideTooltip = () => setTooltip(null);

  return {
    period,
    isMonth,
    metric,
    buckets,
    tooltip,
    periodTabs,
    metricTabs,
    barHeight,
    barLevel,
    averageOffset,
    averageLabel,
    hasAverage,
    selectPeriod: setPeriod,
    selectMetric: setMetric,
    showTooltip,
    hideTooltip,
  };
};
