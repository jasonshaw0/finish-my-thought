import { useCallback, useRef, useState } from 'react';
import { buildImagePrompt } from '../lib/promptBuilder';
import { generateContinuation, GeminiError, runPlanner } from '../lib/gemini';
import type { AppSettings, CanvasMetadata, GenerationStage, PlannerResponse } from '../types/app';

type PendingQuestion = {
  question: string;
  plannerResponse: PlannerResponse;
  canvasDataUrl: string;
};

const progressByStage: Record<GenerationStage, number> = {
  idle: 0,
  capturing: 8,
  analyzing: 24,
  question: 38,
  prompting: 48,
  generating: 72,
  decoding: 86,
  committing: 94,
  done: 100,
  error: 100,
};

export function useGeminiTurn({
  settings,
  captureCanvas,
  getCanvasMetadata,
  saveBeforeAiTurn,
  commitAiImage,
  openSettings,
}: {
  settings: AppSettings;
  captureCanvas: () => string;
  getCanvasMetadata: () => CanvasMetadata;
  saveBeforeAiTurn: () => void;
  commitAiImage: (dataUrl: string) => Promise<void>;
  openSettings: () => void;
}) {
  const abortControllerRef = useRef<AbortController | null>(null);
  const [stage, setStage] = useState<GenerationStage>('idle');
  const [status, setStatus] = useState('Ready.');
  const [error, setError] = useState<string | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<PendingQuestion | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const setStatusStage = useCallback((nextStage: GenerationStage, nextStatus: string) => {
    setStage(nextStage);
    setStatus(nextStatus);
  }, []);

  const resetTransientState = useCallback(() => {
    setError(null);
    setPendingQuestion(null);
  }, []);

  const handleError = useCallback((caught: unknown) => {
    const message =
      caught instanceof GeminiError || caught instanceof Error
        ? caught.message
        : 'Something went wrong while generating the AI turn.';
    setStage('error');
    setStatus(message);
    setError(message);
  }, []);

  const finishGeneration = useCallback(
    async ({
      canvasDataUrl,
      plannerResponse,
      userAnswer,
      controller,
    }: {
      canvasDataUrl: string;
      plannerResponse?: PlannerResponse | null;
      userAnswer?: string;
      controller?: AbortController;
    }) => {
      const activeController = controller ?? new AbortController();
      abortControllerRef.current = activeController;
      setIsGenerating(true);
      setPendingQuestion(null);

      try {
        if (!plannerResponse && !settings.allowClarifyingQuestion) {
          setStatusStage('prompting', 'Planning the next turn...');
          buildImagePrompt(settings);
        }

        setStatusStage('prompting', 'Preparing Gemini image request...');
        setStatusStage('generating', 'Generating AI continuation...');
        const imageDataUrl = await generateContinuation({
          settings,
          canvasDataUrl,
          plannerResponse,
          userAnswer,
          signal: activeController.signal,
        });

        setStatusStage('decoding', 'Decoding image result...');
        setStatusStage('committing', 'Committing AI turn...');
        await commitAiImage(imageDataUrl);
        setStatusStage('done', 'Done.');
      } catch (caught) {
        handleError(caught);
      } finally {
        abortControllerRef.current = null;
        setIsGenerating(false);
      }
    },
    [commitAiImage, handleError, settings, setStatusStage],
  );

  const startAiTurn = useCallback(async () => {
    resetTransientState();

    if (!settings.apiKey.trim()) {
      setStatusStage('error', 'Add a Gemini API key first.');
      openSettings();
      return;
    }

    setStatusStage('capturing', 'Capturing canvas...');
    const metadata = getCanvasMetadata();
    if (metadata.isBlank) {
      setStage('error');
      setStatus('Draw something first.');
      setError('Draw something first.');
      return;
    }

    saveBeforeAiTurn();
    const canvasDataUrl = captureCanvas();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsGenerating(true);

    try {
      let plannerResponse: PlannerResponse | null = null;

      if (settings.allowClarifyingQuestion) {
        setStatusStage('analyzing', 'Reading your visual style...');
        plannerResponse = await runPlanner({
          settings,
          canvasDataUrl,
          canvasMetadata: metadata,
          signal: controller.signal,
        });

        if (plannerResponse.shouldAskQuestion && plannerResponse.question) {
          setStatusStage('question', 'Checking if a quick question is useful...');
          setPendingQuestion({ question: plannerResponse.question, plannerResponse, canvasDataUrl });
          setIsGenerating(false);
          return;
        }
      }

      await finishGeneration({ canvasDataUrl, plannerResponse, controller });
    } catch (caught) {
      handleError(caught);
    } finally {
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  }, [
    captureCanvas,
    finishGeneration,
    getCanvasMetadata,
    handleError,
    openSettings,
    resetTransientState,
    saveBeforeAiTurn,
    settings,
    setStatusStage,
  ]);

  const answerQuestion = useCallback(
    async (answer: string) => {
      if (!pendingQuestion) return;
      await finishGeneration({
        canvasDataUrl: pendingQuestion.canvasDataUrl,
        plannerResponse: pendingQuestion.plannerResponse,
        userAnswer: answer,
      });
    },
    [finishGeneration, pendingQuestion],
  );

  const ignoreQuestion = useCallback(async () => {
    if (!pendingQuestion) return;
    await finishGeneration({
      canvasDataUrl: pendingQuestion.canvasDataUrl,
      plannerResponse: pendingQuestion.plannerResponse,
    });
  }, [finishGeneration, pendingQuestion]);

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort();
    setPendingQuestion(null);
    setIsGenerating(false);
    setStatusStage('idle', 'Cancelled.');
  }, [setStatusStage]);

  return {
    stage,
    progress: progressByStage[stage],
    status,
    error,
    isGenerating,
    pendingQuestion,
    startAiTurn,
    answerQuestion,
    ignoreQuestion,
    cancel,
  };
}
