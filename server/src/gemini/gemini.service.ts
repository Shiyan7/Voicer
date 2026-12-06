import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Content,
  FunctionCall,
  GenerateContentConfig,
  GoogleGenAI,
  Part,
  ThinkingLevel,
} from '@google/genai';
import { LlmTool } from '../llm/llm-tool';
import { LlmTurn } from '../llm/llm-turn';
import { GeminiStreamOptions } from './gemini-stream-options';

const MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

@Injectable()
export class GeminiService {
  private readonly ai: GoogleGenAI;

  constructor(configService: ConfigService) {
    this.ai = new GoogleGenAI({
      apiKey: configService.get<string>('GEMINI_API_KEY'),
    });
  }

  async generateJson<T>(
    contents: string,
    schema: object,
    isUsable: (parsed: T) => boolean,
    thinkingLevel?: ThinkingLevel,
  ): Promise<T> {
    const response = await this.withFallback((model) =>
      this.ai.models.generateContent({
        model,
        contents,
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: schema,
          ...(thinkingLevel && { thinkingConfig: { thinkingLevel } }),
        },
      }),
    );
    const parsed = JSON.parse(response.text || '{}') as T;
    if (!isUsable(parsed)) throw new Error('Gemini returned empty output');
    return parsed;
  }

  async streamText(
    systemInstruction: string,
    turns: LlmTurn[],
    onText: (text: string) => Promise<void>,
    { signal, thinkingLevel, tools = [] }: GeminiStreamOptions = {},
  ): Promise<string> {
    const contents = turns.map(this.toContent);
    const config: GenerateContentConfig = {
      systemInstruction,
      abortSignal: signal,
      ...(thinkingLevel && { thinkingConfig: { thinkingLevel } }),
      ...(tools.length && {
        tools: [{ functionDeclarations: tools.map(this.toDeclaration) }],
      }),
    };

    let text = '';
    for (;;) {
      const parts = await this.stream(contents, config, async (delta) => {
        text += delta;
        await onText(text);
      });
      const calls = parts.flatMap((part) => part.functionCall ?? []);
      if (!calls.length) break;

      contents.push({ role: 'model', parts });
      contents.push({ role: 'user', parts: await this.runTools(calls, tools) });
    }

    if (!text) throw new Error('Gemini returned empty output');
    return text;
  }

  private async stream(
    contents: Content[],
    config: GenerateContentConfig,
    onDelta: (delta: string) => Promise<void>,
  ): Promise<Part[]> {
    const stream = await this.withFallback((model) =>
      this.ai.models.generateContentStream({ model, contents, config }),
    );

    const parts: Part[] = [];
    for await (const chunk of stream) {
      const chunkParts = chunk.candidates?.[0]?.content?.parts ?? [];
      parts.push(...chunkParts);
      const delta = chunkParts
        .filter((part) => part.text && !part.thought)
        .map((part) => part.text)
        .join('');
      if (delta) await onDelta(delta);
    }
    return parts;
  }

  private async withFallback<T>(
    request: (model: string) => Promise<T>,
    [model, ...fallbacks] = MODELS,
  ): Promise<T> {
    try {
      return await request(model);
    } catch (error) {
      const isAborted = error instanceof Error && error.name === 'AbortError';
      if (isAborted || !fallbacks.length) throw error;
      return this.withFallback(request, fallbacks);
    }
  }

  private runTools(calls: FunctionCall[], tools: LlmTool[]): Promise<Part[]> {
    return Promise.all(
      calls.map(async ({ id, name, args }) => {
        const tool = tools.find((candidate) => candidate.name === name);
        const toolResult = tool
          ? await tool.run(args ?? {})
          : { output: { error: `Unknown tool ${name}` } };

        return {
          functionResponse: {
            id,
            name,
            response: toolResult.output,
            parts: toolResult.images?.map((image) => ({ inlineData: image })),
          },
        };
      }),
    );
  }

  private toDeclaration(tool: LlmTool) {
    return {
      name: tool.name,
      description: tool.description,
      parametersJsonSchema: tool.parameters,
    };
  }

  private toContent(turn: LlmTurn): Content {
    const images = (turn.images ?? []).map((image) => ({
      inlineData: image,
    }));
    return { role: turn.role, parts: [...images, { text: turn.text }] };
  }
}
