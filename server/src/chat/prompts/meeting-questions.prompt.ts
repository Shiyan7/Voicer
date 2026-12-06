import { formatTranscript } from '../../transcription/format-transcript';
import { QUESTIONS_RULE } from '../../summarization/prompts/questions-rule';
import { TranscribedSegment } from '../../transcription/transcription.types';

export const QUESTIONS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: { questions: { type: 'array', items: { type: 'string' } } },
  required: ['questions'],
  additionalProperties: false,
};

const QUESTIONS_TRANSCRIPT_CHARS = 60000;

export function buildMeetingQuestionsPrompt(
  segments: TranscribedSegment[],
): string {
  return [
    'You suggest questions about a meeting. Read the transcript and return only questions.',
    '',
    'LANGUAGE: write the questions in the language actually spoken in the transcript.',
    'Never mention speaker numbers like "Speaker 1".',
    QUESTIONS_RULE,
    '',
    'Transcript:',
    formatTranscript(segments).slice(0, QUESTIONS_TRANSCRIPT_CHARS),
  ].join('\n');
}
