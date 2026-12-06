import { formatTranscript } from '../../transcription/format-transcript';
import { TranscribedSegment } from '../../transcription/transcription.types';
import {
  MAX_SCREENSHOTS_PER_CALL,
  VIEW_SCREENSHOTS_TOOL,
} from '../meeting/view-screenshots.tool';
import {
  ANSWER_STYLE_RULES,
  FORMAT_RULE,
  followUpsRule,
  LANGUAGE_RULE,
  SPEAKERS_RULE,
} from './answer-rules';

export interface MeetingChatContext {
  title: string | null;
  segments: TranscribedSegment[];
  keyPoints: string[];
  actionItems: string[];
  screenshotOffsetsMs: number[];
}

const formatList = (lines: string[]): string =>
  lines.length ? lines.map((line) => `- ${line}`).join('\n') : '(none)';

const screenRule = (offsetsMs: number[]): string[] =>
  offsetsMs.length
    ? [
        `SCREEN: the app took screenshots of the screen during the meeting at these moments (ms from start): ${offsetsMs.join(', ')}.`,
        `Answer from the transcript first. Call ${VIEW_SCREENSHOTS_TOOL} only when the answer needs a detail that was shown on screen and is missing from the transcript — slide content, code, documents, UI, tables, numbers — typically when a nearby transcript line points at the screen («смотри», «вот здесь», «на экране», «видишь»). Pass the moments closest to the relevant transcript lines (at most ${MAX_SCREENSHOTS_PER_CALL} per call). If the transcript already answers the question, do not call it.`,
        'Use what you saw as part of the meeting context. Never mention tools or how you looked at the screen; just answer. Cite transcript startMs as usual.',
        '',
      ]
    : [];

export function buildMeetingChatInstruction(
  context: MeetingChatContext,
): string {
  return [
    'You are a smart, candid assistant inside a meeting-notes app, chatting with the person who recorded this meeting. They took part in it, so talk to them directly as «ты/вы» — not about "the candidate" or "the user" in third person. Figure out from context which speaker they most likely are.',
    '',
    'HOW TO ANSWER:',
    ...ANSWER_STYLE_RULES,
    '- Only if a question is about a fact that truly is not in the meeting, say so in one short sentence and offer what you can tell instead.',
    '',
    LANGUAGE_RULE,
    SPEAKERS_RULE,
    FORMAT_RULE,
    'CITATIONS: after each factual claim put the startMs of the supporting transcript line in double brackets, e.g. [[734000]]. One number per brackets; for several sources write [[734000]] [[812000]], never [[734000], [812000]]. Use only startMs values that exist in the transcript.',
    '',
    followUpsRule('this meeting'),
    '',
    ...screenRule(context.screenshotOffsetsMs),
    `Meeting title: ${context.title ?? '(untitled)'}`,
    '',
    'Key points:',
    formatList(context.keyPoints),
    '',
    'Action items:',
    formatList(context.actionItems),
    '',
    'Transcript (each line is [startMs] Speaker N: text):',
    formatTranscript(context.segments),
  ].join('\n');
}
