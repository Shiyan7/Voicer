import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PubSub } from 'graphql-subscriptions';
import { Repository } from 'typeorm';
import { describeError } from '../common/describe-error';
import { requireText } from '../common/require-text';
import { LlmTurn } from '../llm/llm-turn';
import { PUB_SUB } from '../pubsub/pubsub.module';
import { topic } from '../pubsub/topic';
import { ChatAnswerRequest } from './answer/chat-answer-request';
import { ChatResponder } from './answer/chat-responder';
import { ArchiveChatResponder } from './archive/archive-chat.responder';
import { ChatMessageEntity } from './chat-message.entity';
import { ChatMessageOutput } from './chat-message.output';
import { toChatMessageOutput } from './chat-message.serializer';
import { ChatRole } from './chat-role.enum';
import { MeetingChatResponder } from './meeting/meeting-chat.responder';
import { ChatThreadEntity } from './threads/chat-thread.entity';
import { ChatThreadsService } from './threads/chat-threads.service';

const MAX_QUESTION_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 20;
const BUSY_MESSAGE = 'Дождитесь окончания ответа';
const RETRY_UNAVAILABLE_MESSAGE = 'Нечего повторять';

const chatMessageTopic = (threadId: string): string =>
  topic('chatMessage', threadId);

interface ChatMessagePayload {
  chatMessage: ChatMessageOutput;
}

@Injectable()
export class ChatService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ChatService.name);
  private readonly answering = new Map<string, AbortController>();

  constructor(
    @InjectRepository(ChatMessageEntity)
    private readonly messagesRepository: Repository<ChatMessageEntity>,
    private readonly threads: ChatThreadsService,
    private readonly meetingResponder: MeetingChatResponder,
    private readonly archiveResponder: ArchiveChatResponder,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.messagesRepository.update(
      { role: ChatRole.ASSISTANT, content: '', isFailed: false },
      { isFailed: true },
    );
  }

  async getMessages(
    userId: string,
    threadId: string,
  ): Promise<ChatMessageOutput[]> {
    await this.threads.findOwned(userId, threadId);
    const messages = await this.messagesRepository.find({
      where: { threadId },
      order: { createdAt: 'ASC' },
    });

    return messages.map((message) =>
      toChatMessageOutput(message, this.isStreaming(message)),
    );
  }

  async ask(
    userId: string,
    threadId: string,
    question: string,
  ): Promise<ChatMessageOutput> {
    const text = requireText(
      question,
      MAX_QUESTION_LENGTH,
      'Некорректный вопрос',
    );
    const thread = await this.threads.findOwned(userId, threadId);
    if (this.answering.has(threadId)) {
      throw new BadRequestException(BUSY_MESSAGE);
    }

    const history = await this.getHistory(threadId);
    const userMessage = await this.saveMessage(threadId, ChatRole.USER, text);
    const assistantMessage = await this.saveMessage(
      threadId,
      ChatRole.ASSISTANT,
      '',
    );
    await this.threads.markAsked(thread, text);

    this.startAnswer(
      thread,
      [...history, { role: 'user', text }],
      assistantMessage,
    );
    return toChatMessageOutput(userMessage);
  }

  async retry(userId: string, threadId: string): Promise<boolean> {
    const thread = await this.threads.findOwned(userId, threadId);
    if (this.answering.has(threadId)) {
      throw new BadRequestException(BUSY_MESSAGE);
    }

    const failedMessage = await this.findRetryableMessage(threadId);
    failedMessage.isFailed = false;
    failedMessage.content = '';
    failedMessage.followUps = [];
    await this.messagesRepository.save(failedMessage);

    this.startAnswer(thread, await this.getHistory(threadId), failedMessage);
    return true;
  }

  async clear(userId: string, threadId: string): Promise<boolean> {
    await this.stopAnswering(userId, threadId);
    await this.messagesRepository.delete({ threadId });
    return true;
  }

  async deleteThread(userId: string, threadId: string): Promise<boolean> {
    await this.threads.delete(await this.stopAnswering(userId, threadId));
    return true;
  }

  async subscribe(
    userId: string,
    threadId: string,
  ): Promise<AsyncIterator<ChatMessagePayload>> {
    await this.threads.findOwned(userId, threadId);

    return this.pubSub.asyncIterableIterator<ChatMessagePayload>(
      chatMessageTopic(threadId),
    );
  }

  private startAnswer(
    thread: ChatThreadEntity,
    turns: LlmTurn[],
    message: ChatMessageEntity,
  ): void {
    const controller = new AbortController();
    this.answering.set(thread.id, controller);
    void this.answer(thread, turns, message, controller.signal).catch(
      (error: unknown) => this.logFailure(thread.id, error),
    );
  }

  private async findRetryableMessage(
    threadId: string,
  ): Promise<ChatMessageEntity> {
    const lastMessage = await this.messagesRepository.findOne({
      where: { threadId },
      order: { createdAt: 'DESC' },
    });
    if (lastMessage?.role !== ChatRole.ASSISTANT || !lastMessage.isFailed) {
      throw new BadRequestException(RETRY_UNAVAILABLE_MESSAGE);
    }
    return lastMessage;
  }

  private async answer(
    thread: ChatThreadEntity,
    turns: LlmTurn[],
    message: ChatMessageEntity,
    signal: AbortSignal,
  ): Promise<void> {
    const reply = await this.responderFor(thread)
      .reply({ thread, turns, signal, ...this.replyHandlers(message, signal) })
      .catch((error: unknown) => {
        if (!signal.aborted) this.logFailure(thread.id, error);
        return null;
      });
    if (signal.aborted) return;

    this.answering.delete(thread.id);
    if (reply) Object.assign(message, reply);
    message.isFailed = !message.content;
    await this.messagesRepository.save(message);
    await this.publish(message, false);
  }

  private replyHandlers(
    message: ChatMessageEntity,
    signal: AbortSignal,
  ): Pick<ChatAnswerRequest, 'onPartial' | 'onScreenView'> {
    let partial = '';
    return {
      onPartial: (content) => {
        partial = content;
        return this.publishPartial(message, content, signal);
      },
      onScreenView: () => this.publishPartial(message, partial, signal, true),
    };
  }

  private responderFor(thread: ChatThreadEntity): ChatResponder {
    return thread.meetingId ? this.meetingResponder : this.archiveResponder;
  }

  private logFailure(threadId: string, error: unknown): void {
    this.logger.error(
      `Failed to answer in chat ${threadId}`,
      describeError(error),
    );
  }

  private async stopAnswering(
    userId: string,
    threadId: string,
  ): Promise<ChatThreadEntity> {
    const thread = await this.threads.findOwned(userId, threadId);
    this.answering.get(threadId)?.abort();
    this.answering.delete(threadId);
    return thread;
  }

  private async getHistory(threadId: string): Promise<LlmTurn[]> {
    const messages = await this.messagesRepository.find({
      where: { threadId, isFailed: false },
      order: { createdAt: 'DESC' },
      take: MAX_HISTORY_MESSAGES,
    });

    return messages
      .reverse()
      .filter((message) => message.content)
      .map((message) => ({
        role: message.role === ChatRole.USER ? 'user' : 'model',
        text: message.content,
      }));
  }

  private saveMessage(
    threadId: string,
    role: ChatRole,
    content: string,
  ): Promise<ChatMessageEntity> {
    return this.messagesRepository.save(
      this.messagesRepository.create({ threadId, role, content }),
    );
  }

  private async publishPartial(
    message: ChatMessageEntity,
    content: string,
    signal: AbortSignal,
    isViewingScreen = false,
  ): Promise<void> {
    if (signal.aborted) return;
    await this.publish({ ...message, content }, true, isViewingScreen);
  }

  private async publish(
    message: ChatMessageEntity,
    isStreaming: boolean,
    isViewingScreen = false,
  ): Promise<void> {
    await this.pubSub.publish(chatMessageTopic(message.threadId), {
      chatMessage: toChatMessageOutput(message, isStreaming, isViewingScreen),
    });
  }

  private isStreaming(message: ChatMessageEntity): boolean {
    return (
      message.role === ChatRole.ASSISTANT &&
      !message.content &&
      !message.isFailed &&
      this.answering.has(message.threadId)
    );
  }
}
