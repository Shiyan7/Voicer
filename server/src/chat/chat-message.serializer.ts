import { ChatMessageEntity } from './chat-message.entity';
import { ChatMessageOutput } from './chat-message.output';

export function toChatMessageOutput(
  message: ChatMessageEntity,
  isStreaming = false,
  isViewingScreen = false,
): ChatMessageOutput {
  return {
    id: message.id,
    threadId: message.threadId,
    role: message.role,
    content: message.content,
    followUps: message.followUps,
    isStreaming,
    isFailed: message.isFailed,
    isViewingScreen,
    createdAt: message.createdAt,
  };
}
