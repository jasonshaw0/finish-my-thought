import { AI_ACTION_OPTIONS, CREATIVITY_LABELS, MEDIUM_OPTIONS, STYLE_LABELS } from './options';
import type { AppSettings, CanvasMetadata, PlannerResponse } from '../types/app';

export const styleSegments = {
  1: 'Style preservation: loose. Use the existing canvas as inspiration, but keep the result visually compatible.',
  2: 'Style preservation: balanced. Match the general line style, colors, and roughness.',
  3: 'Style preservation: strong. Closely match stroke width, colors, spacing, hand-drawn imperfections, and overall visual rhythm.',
  4: 'Style preservation: strict. Preserve messy handwriting, line wobble, imperfect curves, uneven spacing, and the original level of skill. Do not polish.',
  5: 'Style preservation: forensic. The addition should look like the exact same person using the exact same mouse continued the drawing. Copy the existing roughness, hesitation, line quality, scale, and color habits. Avoid any professional-looking cleanup.',
} as const;

export const creativitySegments = {
  1: 'Creativity: conservative. Add the most obvious continuation.',
  2: 'Creativity: natural. Add a fitting continuation without surprising the user too much.',
  3: 'Creativity: playful. Add something clever or charming while respecting the original.',
  4: 'Creativity: weird. Add an unexpected but coherent continuation.',
  5: 'Creativity: chaotic. Add a surprising continuation, but still preserve the original style and intent.',
} as const;

const baseImagePrompt = `You are the next human participant in a turn-based collaborative drawing game.

Your task is to continue the provided canvas as if you are using the same mouse, same brush, same rough human drawing style, same visual language, same approximate handwriting, same color habits, and same level of polish as the existing user-created content.

CRITICAL RULES:
1. Preserve all existing marks exactly as much as possible.
2. Do not erase, redraw, clean up, beautify, or replace the user's existing work.
3. Only add the next continuation to the canvas.
4. Match the user's stroke thickness, wobble, pressure simulation, spacing, scale, color palette, and hand-drawn imperfections.
5. Do not convert handwritten content into perfect typed fonts.
6. Do not turn rough mouse art into polished digital illustration.
7. If the canvas contains math, equations, symbols, or proof fragments, continue them in a mathematically sensible way while preserving handwritten appearance.
8. If the canvas contains a drawing, continue the visual idea naturally.
9. If the canvas contains a diagram, add only logical diagram elements that fit the existing style.
10. The result should look like the same human user continued drawing for one more turn.

Return one complete updated canvas image. The existing canvas should remain visually unchanged except for your added continuation.`;

const modeSegments = {
  'finish-my-thought': `MODE: Finish My Thought

Auto-detect the visual intent of the canvas. It may be art, a doodle, a map, a comic, a joke, a pattern, math notation, a diagram, or a mixed visual idea.

Continue it in the most natural way. Add enough content that the AI turn feels meaningful, but do not complete the entire possible artwork unless the canvas strongly implies a short completion.

The continuation should feel like a second player taking a single turn.`,
  'guided-continuation': `MODE: Guided Continuation

The user has provided explicit guidance.

Selected medium: {medium}
Selected AI action: {action}

Respect these settings over auto-detection unless they are clearly impossible.
Continue the canvas according to the selected action while preserving the user's visual style.`,
  'math-symbols': `MODE: Math & Symbols

The canvas should be treated as handwritten math, notation, proof, symbolic reasoning, or a structured technical sketch.

Continue with one small-to-medium logical step.

Rules:
- Preserve handwritten messiness.
- Keep notation spatially consistent.
- Do not typeset.
- Do not over-explain.
- Do not fill the entire canvas.
- Continue as if writing by hand with the same marker/pen.
- If the expression is incomplete, complete or extend it.
- If it is a proof fragment, add the next natural line.
- If it is a diagram, add the next useful label, arrow, relation, or symbol.
- Prefer correctness over creativity.`,
} as const;

const labelFor = <T extends string>(options: Array<{ value: T; label: string }>, value: T) =>
  options.find((option) => option.value === value)?.label ?? value;

const buildModeSegment = (settings: AppSettings) => {
  if (settings.mode !== 'guided-continuation') {
    return modeSegments[settings.mode];
  }

  return modeSegments['guided-continuation']
    .replace('{medium}', labelFor(MEDIUM_OPTIONS, settings.medium))
    .replace('{action}', labelFor(AI_ACTION_OPTIONS, settings.aiAction));
};

export function buildPlannerPrompt(settings: AppSettings, canvasMetadata: CanvasMetadata): string {
  return `You are planning one AI turn for Finish My Thought, a silent human-AI collaborative drawing game.

Analyze the provided canvas image. Decide whether a single short clarification question is genuinely necessary before drawing.

Return strict JSON only with this exact shape:
{
  "shouldAskQuestion": boolean,
  "question": string | null,
  "inferredMedium": string,
  "inferredIntent": string,
  "imagePrompt": string
}

Rules:
- Ask at most one question.
- Ask only if the canvas is genuinely ambiguous.
- If asking, the question must be under 120 characters.
- Do not start a conversation.
- The imagePrompt must be usable directly by an image editing model.
- Preserve the user's existing strokes and continue, never replace.

Canvas: ${canvasMetadata.width}x${canvasMetadata.height}, blank=${canvasMetadata.isBlank}
Mode: ${settings.mode}
Medium setting: ${labelFor(MEDIUM_OPTIONS, settings.medium)}
AI action setting: ${labelFor(AI_ACTION_OPTIONS, settings.aiAction)}
${styleSegments[settings.stylePreservation]}
${creativitySegments[settings.creativity]}

${buildImagePrompt(settings)}`;
}

export function buildImagePrompt(
  settings: AppSettings,
  plannerResponse?: PlannerResponse | null,
  userAnswer?: string,
): string {
  const plannerContext = plannerResponse?.imagePrompt
    ? `Planner's inferred direction:
${plannerResponse.imagePrompt}`
    : '';

  const answerContext = userAnswer?.trim()
    ? `User clarification answer:
${userAnswer.trim()}`
    : '';

  const mathCreativityGuard =
    settings.mode === 'math-symbols'
      ? 'For Math & Symbols mode, creativity may affect visual presentation or tiny side annotations, but mathematical continuation must remain sensible and valid.'
      : '';

  return [
    baseImagePrompt,
    buildModeSegment(settings),
    styleSegments[settings.stylePreservation],
    creativitySegments[settings.creativity],
    mathCreativityGuard,
    plannerContext,
    answerContext,
    `Selected reasoning model: ${settings.reasoningModel}. Selected image model: ${settings.imageModel}.`,
    `Current slider labels: style=${STYLE_LABELS[settings.stylePreservation].label}, creativity=${CREATIVITY_LABELS[settings.creativity].label}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}
