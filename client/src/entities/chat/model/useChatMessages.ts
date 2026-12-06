import { ChatMessageOutput, ChatRole } from '@schema';
import {
  batch,
  createEffect,
  createMemo,
  createSignal,
  mapArray,
  on,
} from 'solid-js';

import { useToasts } from '@/entities/toasts';
import { i18n } from '@/shared/i18n';

import { chatAskMutation } from '../api/chatAskMutation';
import { chatClearMutation } from '../api/chatClearMutation';
import { chatMessagesQuery } from '../api/chatMessagesQuery';
import { chatMessageSubscription } from '../api/chatMessageSubscription';
import { chatRetryMutation } from '../api/chatRetryMutation';
import { PENDING_MESSAGE_ID } from '../config/chatConfig';
import { mergeMessages } from '../lib/mergeMessages';
import { snapshotMessages } from '../lib/snapshotMessages';
import { toChatMessageView } from '../lib/toChatMessageView';
import { toPendingMessage } from '../lib/toPendingMessage';
import { ChatMessagesDeps } from '../types/ChatMessagesDeps';
import { useTypewriter } from './useTypewriter';

export const useChatMessages = (deps: ChatMessagesDeps) => {
  const [messages, setMessages] = createSignal<ChatMessageOutput[]>([]);
  const [isAwaiting, setIsAwaiting] = createSignal(false);
  const [draft, setDraft] = createSignal('');
  const [pendingQuestion, setPendingQuestion] = createSignal<string | null>(
    null,
  );
  const toasts = useToasts();
  const liveIds = new Set<string>([PENDING_MESSAGE_ID]);
  const typewriter = useTypewriter(messages);

  const threadVariables = () => ({ threadId: deps.threadId() ?? '' });

  const isPaused = () => !deps.threadId();

  const [messagesResult] = chatMessagesQuery(threadVariables, {
    pause: isPaused,
  });
  const [, askMutation] = chatAskMutation();
  const [, clearMutation] = chatClearMutation();
  const [, retryMutation] = chatRetryMutation();

  const addMessages = (incoming: ChatMessageOutput[]) =>
    setMessages((current) =>
      mergeMessages(
        current,
        incoming.filter(({ threadId }) => threadId === deps.threadId()),
      ),
    );

  const upsert = (message: ChatMessageOutput) => {
    liveIds.add(message.id);
    addMessages([message]);
    if (message.role !== ChatRole.Assistant) return;
    typewriter.type(message.id);
    if (!message.isStreaming) setIsAwaiting(false);
  };

  chatMessageSubscription(threadVariables, upsert, { pause: isPaused });

  const loadedMessages = () => {
    const storeMessages = messagesResult.data?.chatMessages;
    return storeMessages && snapshotMessages(storeMessages);
  };

  createEffect(on(loadedMessages, (loaded) => loaded && addMessages(loaded)));

  const resetThread = (_: string | undefined, previous?: string) => {
    setMessages([]);
    addMessages(loadedMessages() ?? []);
    if (!previous) return;
    setIsAwaiting(false);
    setPendingQuestion(null);
  };

  createEffect(on(deps.threadId, resetThread, { defer: true }));

  const shownMessages = createMemo(() => messages().map(typewriter.reveal));

  const visibleMessages = createMemo(() =>
    shownMessages().filter((message) => message.content || message.isFailed),
  );

  const isPendingSaved = (question: string) =>
    visibleMessages().some(
      ({ role, content }) => role === ChatRole.User && content === question,
    );

  const feedMessages = createMemo(() => {
    const pending = pendingQuestion();
    return pending && !isPendingSaved(pending)
      ? [...visibleMessages(), toPendingMessage(pending)]
      : visibleMessages();
  });

  const chatMessages = createMemo(
    mapArray(feedMessages, (message) =>
      toChatMessageView(message, liveIds.has(message.id)),
    ),
  );

  const isAnswering = () =>
    isAwaiting() || shownMessages().some((message) => message.isStreaming);

  const canSend = () => Boolean(draft().trim()) && !isAnswering();

  const resolveThreadId = async () =>
    deps.threadId() ?? (await deps.createThread?.());

  const sendQuestion = async (question: string) => {
    const threadId = await resolveThreadId();
    if (!threadId) return null;
    const response = await askMutation({ threadId, question });
    return response.data?.chatAsk ?? null;
  };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || isAnswering()) return;

    setDraft('');
    setIsAwaiting(true);
    setPendingQuestion(text);
    const userMessage = await sendQuestion(text);
    if (userMessage) {
      batch(() => {
        upsert(userMessage);
        setPendingQuestion(null);
      });
      deps.onAsked?.();
      return;
    }
    setPendingQuestion(null);
    setIsAwaiting(false);
    setDraft(text);
    toasts.show('error', i18n.t('chat.error'));
  };

  const submit = () => void ask(draft());

  const retry = async () => {
    const threadId = deps.threadId();
    const failed = messages().at(-1);
    if (!threadId || !failed || isAnswering()) return;
    addMessages([{ ...failed, isFailed: false, isStreaming: true }]);
    const response = await retryMutation({ threadId });
    if (!response.error) return;
    addMessages([failed]);
    toasts.show('error', i18n.t('chat.retry_error'));
  };

  const clear = async () => {
    const threadId = deps.threadId();
    if (!threadId || isAnswering()) return;
    const response = await clearMutation({ threadId });
    if (response.error) {
      toasts.show('error', i18n.t('chat.clear_error'));
      return;
    }
    setMessages([]);
  };

  const lastMessage = () => shownMessages().at(-1);

  const canRetry = (id: string) => {
    const last = lastMessage();
    return last?.id === id && last.isFailed && !isAnswering();
  };

  const followUps = () => {
    const last = lastMessage();
    if (!last || last.role !== ChatRole.Assistant || last.isStreaming)
      return [];
    return last.followUps;
  };

  const isThinking = () => {
    const last = lastMessage();
    return (
      isAnswering() && (!last || last.role === ChatRole.User || !last.content)
    );
  };

  const isViewingScreen = () => {
    const last = lastMessage();
    return (
      isThinking() && last?.role === ChatRole.Assistant && last.isViewingScreen
    );
  };

  const questionCount = () =>
    messages().filter((message) => message.role === ChatRole.User).length;

  const hasMessages = () => messages().length > 0;

  const isThreadLoaded = () => {
    const threadId = deps.threadId();
    return (
      !threadId ||
      (!messagesResult.fetching &&
        messagesResult.operation?.variables.threadId === threadId)
    );
  };

  const isLoading = () => !isThreadLoaded() && !hasMessages() && !isAnswering();

  return {
    draft,
    setDraft,
    ask,
    submit,
    canSend,
    clear,
    retry,
    canRetry,
    messages: chatMessages,
    questionCount,
    hasMessages,
    isLoading,
    followUps,
    isThinking,
    isViewingScreen,
    isAnswering,
  };
};
