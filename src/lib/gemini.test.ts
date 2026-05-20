import { describe, expect, it } from 'vitest';
import { GeminiError, parsePlannerResponse } from './gemini';

describe('parsePlannerResponse', () => {
  it('parses strict planner JSON', () => {
    const parsed = parsePlannerResponse(
      JSON.stringify({
        shouldAskQuestion: true,
        question: 'Is this a map?',
        inferredMedium: 'map',
        inferredIntent: 'continue a route',
        imagePrompt: 'Add the next route in the same hand.',
      }),
    );

    expect(parsed.shouldAskQuestion).toBe(true);
    expect(parsed.question).toBe('Is this a map?');
    expect(parsed.imagePrompt).toContain('same hand');
  });

  it('throws a sanitized error for invalid JSON', () => {
    expect(() => parsePlannerResponse('not json')).toThrow(GeminiError);
    expect(() => parsePlannerResponse('not json')).toThrow('invalid JSON');
  });
});
