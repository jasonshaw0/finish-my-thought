import { describe, expect, it } from 'vitest';
import { DEFAULT_IMAGE_MODEL, DEFAULT_REASONING_MODEL } from './models';
import { buildImagePrompt } from './promptBuilder';
import type { AppSettings } from '../types/app';

const baseSettings: AppSettings = {
  apiKey: '',
  saveApiKeyLocally: false,
  reasoningModel: DEFAULT_REASONING_MODEL,
  imageModel: DEFAULT_IMAGE_MODEL,
  mode: 'finish-my-thought',
  medium: 'auto',
  aiAction: 'continue-naturally',
  stylePreservation: 3,
  creativity: 3,
  allowClarifyingQuestion: true,
  brushColor: '#111827',
  brushSize: 9,
  smoothingMode: 'balanced',
};

describe('buildImagePrompt', () => {
  it('includes style and creativity slider instructions', () => {
    const prompt = buildImagePrompt(baseSettings);

    expect(prompt).toContain('Style preservation: strong');
    expect(prompt).toContain('Creativity: playful');
    expect(prompt).toContain('Preserve all existing marks');
  });

  it('adds math-specific correctness guidance', () => {
    const prompt = buildImagePrompt({ ...baseSettings, mode: 'math-symbols', creativity: 5 });

    expect(prompt).toContain('MODE: Math & Symbols');
    expect(prompt).toContain('mathematical continuation must remain sensible and valid');
    expect(prompt).toContain('Do not typeset');
  });

  it('uses guided continuation controls', () => {
    const prompt = buildImagePrompt({
      ...baseSettings,
      mode: 'guided-continuation',
      medium: 'comic-storyboard',
      aiAction: 'make-funnier',
    });

    expect(prompt).toContain('Selected medium: Comic / Storyboard');
    expect(prompt).toContain('Selected AI action: Make it funnier');
  });
});
