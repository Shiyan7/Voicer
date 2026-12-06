import { i18n } from '@/shared/i18n';

export const toThinkingLabel = (isViewingScreen: boolean): string =>
  i18n.t(isViewingScreen ? 'chat.viewing_screen' : 'chat.thinking');
