import { Show } from 'solid-js';

import { i18n } from '@/shared/i18n';
import { Dropdown } from '@/shared/ui/dropdown';
import { Icon } from '@/shared/ui/icon';
import { PageFade } from '@/shared/ui/page-fade';

import { useStats } from './model/useStats';
import { ActivityChart } from './segments/activity-chart';
import { DayPanel, DayPanelHint } from './segments/day-panel';
import { Heatmap } from './segments/heatmap';
import { Kpi } from './segments/kpi';
import { Sources } from './segments/sources';
import { statsStyles } from './Stats.styles';

const styles = statsStyles();

export function StatsOrchestrator() {
  const vm = useStats();

  return (
    <PageFade>
      <div class={styles.root()}>
        <header class={styles.header()}>
          <h1 class={styles.title()}>{i18n.t('stats.title')}</h1>
          <Dropdown
            options={vm.yearOptions()}
            selected={vm.year()}
            onSelect={vm.selectYear}
            triggerClass={styles.yearTrigger()}
            trigger={(opened) => (
              <>
                {vm.year()}
                <Icon
                  class={styles.yearChevron({ opened })}
                  size={16}
                  name="common:chevron-right"
                />
              </>
            )}
          />
        </header>
        <section class={styles.section()}>
          <h2 class={styles.sectionTitle()}>{i18n.t('stats.all_time')}</h2>
          <Kpi summary={vm.summary()} />
        </section>
        <Heatmap
          year={vm.year()}
          days={vm.days()}
          selectedDate={vm.selectedDate()}
          isLoading={vm.isYearLoading()}
          onSelect={vm.toggleDate}
        />
        <ActivityChart
          year={vm.year()}
          days={vm.days()}
          isLoading={vm.isYearLoading()}
        />
        <Show when={vm.selectedDate()} fallback={<DayPanelHint />}>
          {(date) => <DayPanel date={date()} />}
        </Show>
        <Sources sources={vm.sources()} />
      </div>
    </PageFade>
  );
}
