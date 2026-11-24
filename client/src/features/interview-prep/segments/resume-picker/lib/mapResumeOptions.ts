import type { InterviewResumeOutput } from '@schema';

export const mapResumeOptions = (
  resumes?: Pick<InterviewResumeOutput, 'sessionId' | 'fileName'>[] | null,
) =>
  resumes?.map((resume) => ({
    id: resume.sessionId,
    label: resume.fileName,
  })) ?? [];
