import type { MutationChatRetryArgs } from '@schema';
import { createMutation } from '@urql/solid';

import { CHAT_RETRY_MUTATION } from './gql/CHAT_RETRY_MUTATION';

interface ChatRetryMutation {
  chatRetry: boolean;
}

export const chatRetryMutation = () =>
  createMutation<ChatRetryMutation, MutationChatRetryArgs>(CHAT_RETRY_MUTATION);
