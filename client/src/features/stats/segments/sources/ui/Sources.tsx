import { For, Show } from 'solid-js';

import { i18n } from '@/shared/i18n';

import { useSources } from '../model/useSources';
import { SourcesDeps } from '../types/SourcesDeps';
import { sourcesStyles } from './Sources.styles';

const styles = sourcesStyles();

export function Sources(deps: SourcesDeps) {
  const vm = useSources(deps);

  return (
    <section class={styles.root()}>
      <h2 class={styles.title()}>{i18n.t('stats.sources.title')}</h2>
      <Show
        when={!vm.isEmpty()}
        fallback={<p class={styles.empty()}>{i18n.t('stats.empty')}</p>}
      >
        <div class={styles.list()}>
          <For each={vm.rows()}>
            {(row) => (
              <div class={styles.row()}>
                <div class={styles.meta()}>
                  <span class={styles.label()}>
                    <span class={styles.dot({ tone: row.tone })} />
                    {row.label}
                  </span>
                  <span class={styles.numbers()}>
                    {row.calls} · {row.duration}
                  </span>
                </div>
                <div class={styles.track()}>
                  <div
                    class={styles.bar({ tone: row.tone })}
                    style={{ width: row.share }}
                  />
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
