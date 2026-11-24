import type { StatsSourceOutput } from '@schema';

import { i18n } from '@/shared/i18n';
import { formatDuration } from '@/shared/lib/time';

import { pluralize } from '../../../lib/pluralize';
import { SourceRow } from '../types/SourceRow';

export const mapSourceRows = (
  sources?: StatsSourceOutput[] | null,
): SourceRow[] => {
  if (!sources?.length) return [];

  const max = Math.max(1, ...sources.map((source) => source.durationSec));

  return sources.map((source) => ({
    label: source.source ?? i18n.t('stats.sources.other'),
    calls: pluralize('stats.calls', source.count),
    duration: formatDuration(source.durationSec),
    share: `${Math.max(2, (source.durationSec / max) * 100)}%`,
  }));
};
