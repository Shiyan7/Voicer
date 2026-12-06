import { ThinkingLevel } from '@google/genai';
import { LlmTool } from '../llm/llm-tool';

export interface GeminiStreamOptions {
  signal?: AbortSignal;
  thinkingLevel?: ThinkingLevel;
  tools?: LlmTool[];
}
