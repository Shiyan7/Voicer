import { i18n } from '@/shared/i18n';
import { Tab } from '@/shared/ui/tabs';

import { AudioPreset } from '../types/AudioPreset';

export const mapPresetTabs = (
  presets?: readonly AudioPreset[] | null,
): Tab<AudioPreset>[] =>
  presets?.map((preset) => ({
    value: preset,
    label: i18n.t(`player.preset_${preset}`),
  })) ?? [];
