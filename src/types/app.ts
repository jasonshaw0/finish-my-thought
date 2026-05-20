export type AppMode = 'finish-my-thought' | 'guided-continuation' | 'math-symbols';

export type Medium =
  | 'auto'
  | 'drawing'
  | 'equation-math'
  | 'diagram-structure'
  | 'comic-storyboard'
  | 'pattern-symbol'
  | 'map-layout'
  | 'mixed-other';

export type AiAction =
  | 'continue-naturally'
  | 'complete-the-idea'
  | 'add-next-logical-step'
  | 'add-detail'
  | 'make-funnier'
  | 'make-stranger'
  | 'preserve-style-strictly'
  | 'improve-slightly';

export type DrawingTool = 'pen' | 'eraser';

export type SmoothingMode = 'off' | 'light' | 'balanced' | 'heavy' | 'lazy';

export type StylePreservation = 1 | 2 | 3 | 4 | 5;

export type Creativity = 1 | 2 | 3 | 4 | 5;

export type GenerationStage =
  | 'idle'
  | 'capturing'
  | 'analyzing'
  | 'question'
  | 'prompting'
  | 'generating'
  | 'decoding'
  | 'committing'
  | 'done'
  | 'error';

export type StrokePoint = {
  x: number;
  y: number;
  t: number;
};

export type Stroke = {
  id: string;
  tool: DrawingTool;
  color: string;
  size: number;
  smoothing: SmoothingMode;
  points: StrokePoint[];
};

export type AppSettings = {
  apiKey: string;
  saveApiKeyLocally: boolean;
  reasoningModel: string;
  imageModel: string;
  mode: AppMode;
  medium: Medium;
  aiAction: AiAction;
  stylePreservation: StylePreservation;
  creativity: Creativity;
  allowClarifyingQuestion: boolean;
  brushColor: string;
  brushSize: number;
  smoothingMode: SmoothingMode;
};

export type PlannerResponse = {
  shouldAskQuestion: boolean;
  question: string | null;
  inferredMedium: string;
  inferredIntent: string;
  imagePrompt: string;
};

export type CanvasMetadata = {
  isBlank: boolean;
  width: number;
  height: number;
};

export type ModelOption = {
  id: string;
  label: string;
  status: 'Stable' | 'Preview';
  role: string;
  recommended: boolean;
};

export type GeminiTurnRequest = {
  settings: AppSettings;
  canvasDataUrl: string;
  canvasMetadata: CanvasMetadata;
};
