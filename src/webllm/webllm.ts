import {Injectable, signal} from '@angular/core';
import SCHEMA from './schema.json';
import {QuestionType} from '../question/question.model';

/**
 * TYPE-ONLY imports (safe – removed from JS bundle)
 */
import type {
  ChatCompletionMessageParam,
  InitProgressReport,
  MLCEngine
} from '@mlc-ai/web-llm';

export type PromptConfig = {
  type: QuestionType;
  length: string;
  complexity: string;
  topic: string;
};

@Injectable({
  providedIn: 'root',
})
export class WebLLM {
  private engine: MLCEngine | null = null;
  progress = signal(0);
  private initProgressCallback = (progress: InitProgressReport) => {
    this.progress.set(progress.progress);
  };

  /**
   * Lazy-load web-llm and initialize engine
   */
  private async initialize(): Promise<void> {
    if (this.engine) return;

    const webllm = await import('@mlc-ai/web-llm');

    this.engine = await webllm.CreateMLCEngine(
      'Llama-3.2-1B-Instruct-q4f32_1-MLC',
      {initProgressCallback: this.initProgressCallback}
    );
  }

  async *generateStream({type, length, complexity, topic}: PromptConfig) {
    await this.initialize();

    const schema = JSON.stringify(
      type === 'open-ended' ? SCHEMA['2'] : SCHEMA['1']
    );

    const questionQuery =
      type === 'multiple-choice'
        ? 'Create a multiple-choice controversial question.'
        : type === 'moral-dilemma'
          ? 'Create a moral dilemma with exactly two opposing options.'
          : 'Create an open-ended controversial question.';

    const lengthHint =
      length === 'short'
        ? 'Keep the context concise (about 1 short paragraph).'
        : length === 'medium'
          ? 'Provide moderate context (1 paragraph).'
          : 'Provide rich context (up to 2 paragraphs).';

    const messages: ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `
You are a philosopher and a JSON API.

RULES:
- Output VALID JSON ONLY
- Follow the provided JSON schema EXACTLY
- No Markdown, no LaTeX, and no boxed text (e.g., no \\boxed{}).
- The "question", "text", and "options" fields must be PLAIN STRING TEXT.
- Use standard punctuation only.
- Do NOT use any special formatting markers.
- The "question" field MUST be a single interrogative sentence ending with a question mark
- The "text" field MUST be 1–2 paragraphs of narrative context
- The "options" field MUST contain at least 2 one-sentence answers
- Do NOT output explanations outside JSON
        `.trim(),
      },
      {
        role: 'user',
        content: `
${questionQuery}

The question must present a controversial subject.
${lengthHint}
Complexity level: ${complexity}.
${topic ? `Topic to focus on: ${topic}.` : ''}

IMPORTANT:
- The "question" field must be a QUESTION
- Options must be contradictory perspectives
- Do NOT use the trolley problem
        `.trim(),
      },
    ];

    const stream = await this.engine!.chat.completions.create({
      messages,
      response_format: { type: 'json_object', schema },
      temperature: 0.2,
      stream: true
    });

    let accumulatedText = "";
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || "";
      accumulatedText += delta;
      yield accumulatedText; // Yield the full string accumulated so far
    }
  }
}
