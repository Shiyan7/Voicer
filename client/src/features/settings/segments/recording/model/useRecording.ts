import { settingsRoot } from '@/shared/roots/settingsRoot';

import { SCREENSHOT_INTERVALS_SEC } from '../config/SCREENSHOT_INTERVALS_SEC';
import { mapIntervalTabs } from '../lib/mapIntervalTabs';

export const useRecording = () => {
  const autoRecord = () => settingsRoot.autoRecord;

  const toggleAutoRecord = () => {
    settingsRoot.toggleAutoRecord();
  };

  const screenshotIntervalTabs = () =>
    mapIntervalTabs(SCREENSHOT_INTERVALS_SEC);

  const screenshotInterval = () => settingsRoot.screenshotIntervalSec;

  const selectScreenshotInterval = (seconds: number) => {
    settingsRoot.setScreenshotIntervalSec(seconds);
  };

  return {
    autoRecord,
    toggleAutoRecord,
    screenshotIntervalTabs,
    screenshotInterval,
    selectScreenshotInterval,
  };
};
