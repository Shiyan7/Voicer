import { Injectable } from '@nestjs/common';
import { GeminiService } from '../../gemini/gemini.service';
import { LlmTool } from '../../llm/llm-tool';
import { MeetingContentService } from '../../meetings/meeting-content.service';
import { MeetingScreenshotsService } from '../../meetings/meeting-screenshots.service';
import {
  ChatAnswerRequest,
  ScreenViewHandler,
} from '../answer/chat-answer-request';
import { ChatReply } from '../answer/chat-reply';
import { ChatResponder } from '../answer/chat-responder';
import { snapMeetingCitations } from '../answer/meeting-citations';
import { parseAnswer } from '../answer/parse-answer';
import {
  buildMeetingChatInstruction,
  MeetingChatContext,
} from '../prompts/meeting-chat.prompt';
import { createViewScreenshotsTool } from './view-screenshots.tool';

@Injectable()
export class MeetingChatResponder implements ChatResponder {
  constructor(
    private readonly content: MeetingContentService,
    private readonly screenshots: MeetingScreenshotsService,
    private readonly gemini: GeminiService,
  ) {}

  async reply({
    thread,
    turns,
    signal,
    onPartial,
    onScreenView,
  }: ChatAnswerRequest): Promise<ChatReply> {
    const { meetingId, userId } = thread;
    if (!meetingId) {
      throw new Error(`Chat ${thread.id} is not bound to a meeting`);
    }
    const context = await this.buildContext(userId, meetingId);
    const formatCitations = snapMeetingCitations(context.segments);

    const text = await this.gemini.streamText(
      buildMeetingChatInstruction(context),
      turns,
      (partial) => onPartial(parseAnswer(partial, formatCitations).content),
      {
        signal,
        tools: this.buildTools(userId, meetingId, context, onScreenView),
      },
    );
    return parseAnswer(text, formatCitations);
  }

  private buildTools(
    userId: string,
    meetingId: string,
    context: MeetingChatContext,
    onScreenView: ScreenViewHandler,
  ): LlmTool[] {
    if (!context.screenshotOffsetsMs.length) return [];

    return [
      createViewScreenshotsTool(async (offsetsMs) => {
        await onScreenView();
        return this.screenshots.readNearest(userId, meetingId, offsetsMs);
      }),
    ];
  }

  private async buildContext(
    userId: string,
    meetingId: string,
  ): Promise<MeetingChatContext> {
    const [meeting, segments, keyPoints, actionItems, screenshotOffsetsMs] =
      await Promise.all([
        this.content.findOwned(userId, meetingId),
        this.content.getSegments(meetingId),
        this.content.getKeyPointTexts(meetingId),
        this.content.getActionItemTexts(meetingId),
        this.screenshots.listOffsets(meetingId),
      ]);

    return {
      title: meeting.title,
      segments,
      keyPoints,
      actionItems,
      screenshotOffsetsMs,
    };
  }
}
