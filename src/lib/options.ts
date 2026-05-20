import type { AiAction, AppMode, Creativity, Medium, SmoothingMode, StylePreservation } from '../types/app';

export const APP_MODES: Array<{ value: AppMode; label: string }> = [
  { value: 'finish-my-thought', label: 'Finish My Thought' },
  { value: 'guided-continuation', label: 'Guided Continuation' },
  { value: 'math-symbols', label: 'Math & Symbols' },
];

export const MEDIUM_OPTIONS: Array<{ value: Medium; label: string }> = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'drawing', label: 'Drawing / Art' },
  { value: 'equation-math', label: 'Equation / Math' },
  { value: 'diagram-structure', label: 'Diagram / Structure' },
  { value: 'comic-storyboard', label: 'Comic / Storyboard' },
  { value: 'pattern-symbol', label: 'Pattern / Symbol' },
  { value: 'map-layout', label: 'Map / Layout' },
  { value: 'mixed-other', label: 'Other / Mixed' },
];

export const AI_ACTION_OPTIONS: Array<{ value: AiAction; label: string }> = [
  { value: 'continue-naturally', label: 'Continue naturally' },
  { value: 'complete-the-idea', label: 'Complete the idea' },
  { value: 'add-next-logical-step', label: 'Add the next logical step' },
  { value: 'add-detail', label: 'Add detail' },
  { value: 'make-funnier', label: 'Make it funnier' },
  { value: 'make-stranger', label: 'Make it stranger' },
  { value: 'preserve-style-strictly', label: 'Preserve style strictly' },
  { value: 'improve-slightly', label: 'Improve slightly while preserving style' },
];

export const SMOOTHING_OPTIONS: Array<{ value: SmoothingMode; label: string }> = [
  { value: 'off', label: 'Off' },
  { value: 'light', label: 'Light' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'heavy', label: 'Heavy' },
  { value: 'lazy', label: 'Lazy' },
];

export const STYLE_LABELS: Record<StylePreservation, { label: string; description: string }> = {
  1: { label: 'Loose', description: 'Use my drawing as inspiration.' },
  2: { label: 'Balanced', description: 'Continue in a similar style.' },
  3: { label: 'Strong', description: 'Closely match my stroke style and colors.' },
  4: { label: 'Strict', description: 'Preserve messy handwriting, line wobble, and scale.' },
  5: { label: 'Forensic', description: 'Add only what a second human using my exact mouse style might add.' },
};

export const CREATIVITY_LABELS: Record<Creativity, { label: string; description: string }> = {
  1: { label: 'Conservative', description: 'Continue the most obvious next step.' },
  2: { label: 'Natural', description: 'Continue naturally.' },
  3: { label: 'Playful', description: 'Add a clever but fitting idea.' },
  4: { label: 'Weird', description: 'Make an unexpected but coherent addition.' },
  5: { label: 'Chaotic', description: 'Surprise me while respecting the original.' },
};
