import { Injectable } from '@nestjs/common';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { MeetingScreenshotImage } from '../../meetings/meeting-screenshot-image';
import { MeetingScreenshotsService } from '../../meetings/meeting-screenshots.service';
import { MeetingsService } from '../../meetings/meetings.service';
import { formatTimestamp } from '../format-timestamp';
import { McpTool } from '../mcp-tool';
import { READ_ONLY_ANNOTATIONS } from '../read-only-annotations';

const MAX_SCREENSHOTS = 6;

const inputSchema = {
  meetingId: z.uuid(),
  atMs: z
    .array(z.number().int().min(0))
    .min(1)
    .max(MAX_SCREENSHOTS)
    .describe(
      'Moments to look at, e.g. atMs of transcript lines that point at the screen; each returns the closest screenshot. get_meeting lists screenshotOffsetsMs.',
    ),
};

@Injectable()
export class GetScreenshotsTool implements McpTool {
  constructor(
    private readonly meetingsService: MeetingsService,
    private readonly screenshots: MeetingScreenshotsService,
  ) {}

  register(server: McpServer, userId: string): void {
    server.registerTool(
      'get_screenshots',
      {
        title: 'Get meeting screenshots',
        description:
          'Screenshots of the screen taken during the meeting, as images. Use when the answer depends on what was shown on screen (slides, code, documents, tables) and the transcript does not say it.',
        inputSchema,
        annotations: READ_ONLY_ANNOTATIONS,
      },
      async ({ meetingId, atMs }) => {
        await this.meetingsService.getMeeting(userId, meetingId);
        const screenshots = await this.screenshots.readNearest(
          userId,
          meetingId,
          atMs,
        );
        return this.toResult(screenshots);
      },
    );
  }

  private toResult(screenshots: MeetingScreenshotImage[]): CallToolResult {
    if (!screenshots.length) {
      return {
        content: [{ type: 'text', text: 'This meeting has no screenshots.' }],
      };
    }

    return {
      content: screenshots.flatMap(({ offsetMs, image }) => [
        { type: 'text', text: `Screenshot at [${formatTimestamp(offsetMs)}]` },
        { type: 'image', data: image.data, mimeType: image.mimeType },
      ]),
    };
  }
}
