import { i18n } from '@/shared/i18n';
import { sumBy } from '@/shared/lib/sumBy';

import { MAX_SOURCES } from '../config/MAX_SOURCES';
import { mapSourceRows } from '../lib/mapSourceRows';
import { SourcesDeps } from '../types/SourcesDeps';

export const useSources = (deps: SourcesDeps) => {
  const groups = () => {
    const top = deps.sources.slice(0, MAX_SOURCES);
    const rest = deps.sources.slice(MAX_SOURCES);
    if (!rest.length) return top;

    return [
      ...top,
      {
        source: i18n.t('stats.sources.rest', { count: String(rest.length) }),
        count: sumBy(rest, (source) => source.count),
        durationSec: sumBy(rest, (source) => source.durationSec),
      },
    ];
  };

  const rows = () => mapSourceRows(groups());

  const isEmpty = () => !deps.sources.length;

  return { rows, isEmpty };
};
