import { LlmInlineImage } from './llm-turn';

export interface LlmToolResult {
  output: Record<string, unknown>;
  images?: LlmInlineImage[];
}

export interface LlmTool {
  name: string;
  description: string;
  parameters: object;
  run(args: Record<string, unknown>): Promise<LlmToolResult>;
}
