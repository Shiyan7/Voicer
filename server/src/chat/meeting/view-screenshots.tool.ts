import { LlmTool } from '../../llm/llm-tool';
import { MeetingScreenshotImage } from '../../meetings/meeting-screenshot-image';

export const VIEW_SCREENSHOTS_TOOL = 'view_screenshots';

export const MAX_SCREENSHOTS_PER_CALL = 6;

type ReadScreenshots = (
  offsetsMs: number[],
) => Promise<MeetingScreenshotImage[]>;

const toOffsets = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((offset): offset is number => typeof offset === 'number')
    : [];

export function createViewScreenshotsTool(read: ReadScreenshots): LlmTool {
  return {
    name: VIEW_SCREENSHOTS_TOOL,
    description:
      'Look at screenshots of the screen taken during the meeting. Pass the moments you want to see; each one returns the closest screenshot.',
    parameters: {
      type: 'object',
      properties: {
        offsetsMs: {
          type: 'array',
          items: { type: 'integer' },
          description: `Moments in milliseconds from the meeting start, at most ${MAX_SCREENSHOTS_PER_CALL}.`,
        },
      },
      required: ['offsetsMs'],
    },
    run: async (args) => {
      const offsetsMs = toOffsets(args.offsetsMs).slice(
        0,
        MAX_SCREENSHOTS_PER_CALL,
      );
      const screenshots = await read(offsetsMs);
      return {
        output: { shownAtMs: screenshots.map(({ offsetMs }) => offsetMs) },
        images: screenshots.map(({ image }) => image),
      };
    },
  };
}
