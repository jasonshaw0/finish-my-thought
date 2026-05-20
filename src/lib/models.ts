import type { ModelOption } from '../types/app';

export const REASONING_MODELS: ModelOption[] = [
  {
    id: 'gemini-3-flash-preview',
    label: 'Gemini 3 Flash',
    status: 'Preview',
    role: 'Default fast reasoning/planning model',
    recommended: true,
  },
  {
    id: 'gemini-3-pro-preview',
    label: 'Gemini 3 Pro',
    status: 'Preview',
    role: 'Highest-quality reasoning option',
    recommended: false,
  },
];

export const IMAGE_MODELS: ModelOption[] = [
  {
    id: 'gemini-3-pro-image-preview',
    label: 'Nano Banana Pro',
    status: 'Preview',
    role: 'Docs-verified Gemini 3 image continuation/editing model',
    recommended: true,
  },
];

export const DEFAULT_REASONING_MODEL =
  REASONING_MODELS.find((model) => model.recommended)?.id ?? REASONING_MODELS[0].id;

export const DEFAULT_IMAGE_MODEL =
  IMAGE_MODELS.find((model) => model.recommended)?.id ?? IMAGE_MODELS[0].id;
