import { ChatThreadSummary } from '../types/ChatThreadSummary';
import { ChatThreadView } from '../types/ChatThreadView';
import { toChatThreadView } from './toChatThreadView';

export const mapChatThreadViews = (
  threads: ChatThreadSummary[] | null | undefined,
  activeId: string | undefined,
): ChatThreadView[] =>
  threads?.map((thread) => toChatThreadView(thread, activeId)) ?? [];
