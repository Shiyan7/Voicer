import { For, Show } from 'solid-js';

import { i18n } from '@/shared/i18n';
import { Tabs } from '@/shared/ui/tabs';

import { useActivityChart } from '../model/useActivityChart';
import { ActivityChartDeps } from '../types/ActivityChartDeps';
import { activityChartStyles } from './ActivityChart.styles';

const styles = activityChartStyles();

export function ActivityChart(deps: ActivityChartDeps) {
  const vm = useActivityChart(deps);

  return (
    <section class={styles.root()}>
      <header class={styles.header()}>
        <div class={styles.heading()}>
          <h2 class={styles.title()}>{i18n.t('stats.activity.title')}</h2>
          <Show when={vm.hasAverage()}>
            <span class={styles.subtitle()}>{vm.averageLabel()}</span>
          </Show>
        </div>
        <div class={styles.controls()}>
          <Tabs
            size="sm"
            tabs={vm.metricTabs()}
            activeTab={vm.metric()}
            onSelect={vm.selectMetric}
          />
          <Tabs
            size="sm"
            tabs={vm.periodTabs()}
            activeTab={vm.period()}
            onSelect={vm.selectPeriod}
          />
        </div>
      </header>
      <div class={styles.plot()} onMouseLeave={vm.hideTooltip}>
        <div class={styles.bars({ loading: deps.isLoading })}>
          <For each={vm.buckets()}>
            {(bucket) => (
              <div
                class={styles.column({ month: vm.isMonth() })}
                onMouseEnter={(event) => vm.showTooltip(bucket, event)}
              >
                <div
                  class={styles.bar({
                    future: bucket.isFuture,
                    level: vm.barLevel(bucket),
                  })}
                  style={{ height: vm.barHeight(bucket) }}
                />
              </div>
            )}
          </For>
        </div>
        <Show when={vm.hasAverage()}>
          <div
            class={styles.average()}
            style={{ bottom: vm.averageOffset() }}
          />
        </Show>
        <Show when={vm.tooltip()}>
          {(tooltip) => (
            <div
              class={styles.tooltip()}
              style={{
                left: `${tooltip().left}px`,
                top: `${tooltip().top}px`,
              }}
            >
              <span class={styles.tooltipTitle()}>{tooltip().title}</span>
              <span class={styles.tooltipText()}>{tooltip().text}</span>
            </div>
          )}
        </Show>
      </div>
      <div class={styles.axis()}>
        <For each={vm.buckets()}>
          {(bucket) => (
            <span class={styles.axisLabel({ month: vm.isMonth() })}>
              {bucket.axisLabel}
            </span>
          )}
        </For>
      </div>
    </section>
  );
}
