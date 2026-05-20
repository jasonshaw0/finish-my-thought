import { useCallback, useEffect, useState } from 'react';
import { CanvasBoard } from './components/CanvasBoard';
import { ClarifyingQuestionBox } from './components/ClarifyingQuestionBox';
import { ControlPanel } from './components/ControlPanel';
import { SettingsModal } from './components/SettingsModal';
import { StatusPanel } from './components/StatusPanel';
import { Toolbar } from './components/Toolbar';
import { TopBar } from './components/TopBar';
import { useCanvas } from './hooks/useCanvas';
import { useGeminiTurn } from './hooks/useGeminiTurn';
import { useSettings } from './hooks/useSettings';
import type { DrawingTool } from './types/app';

const STARTED_KEY = 'finish-my-thought-started';

function App() {
  const { settings, updateSettings } = useSettings();
  const canvas = useCanvas();
  const [tool, setTool] = useState<DrawingTool>('pen');
  const [settingsOpen, setSettingsOpen] = useState(() => window.localStorage.getItem(STARTED_KEY) !== 'true');
  const firstRun = window.localStorage.getItem(STARTED_KEY) !== 'true';

  const closeSettings = useCallback(() => {
    window.localStorage.setItem(STARTED_KEY, 'true');
    setSettingsOpen(false);
  }, []);

  const geminiTurn = useGeminiTurn({
    settings,
    captureCanvas: canvas.capture,
    getCanvasMetadata: canvas.getMetadata,
    saveBeforeAiTurn: canvas.saveBeforeAiTurn,
    commitAiImage: canvas.commitAiImage,
    openSettings: () => setSettingsOpen(true),
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';

      if (event.key === 'Escape') {
        if (settingsOpen) setSettingsOpen(false);
        else geminiTurn.cancel();
      }

      if (isTyping) return;

      if (event.key.toLowerCase() === 'b') setTool('pen');
      if (event.key.toLowerCase() === 'e') setTool('eraser');
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) canvas.redo();
        else canvas.undo();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        canvas.redo();
      }
      if (event.key === '[') updateSettings({ brushSize: Math.max(2, settings.brushSize - 1) });
      if (event.key === ']') updateSettings({ brushSize: Math.min(44, settings.brushSize + 1) });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canvas, geminiTurn, settings.brushSize, settingsOpen, updateSettings]);

  return (
    <div className="flex h-screen min-h-[720px] flex-col bg-slate-950 text-slate-100">
      <TopBar
        mode={settings.mode}
        hasApiKey={Boolean(settings.apiKey.trim())}
        isGenerating={geminiTurn.isGenerating}
        canRollbackAi={canvas.canRollbackAi}
        onModeChange={(mode) => updateSettings({ mode })}
        onAiTurn={geminiTurn.startAiTurn}
        onRollbackAi={canvas.rollbackAi}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <Toolbar
          tool={tool}
          color={settings.brushColor}
          size={settings.brushSize}
          smoothing={settings.smoothingMode}
          canUndo={canvas.canUndo}
          canRedo={canvas.canRedo}
          onToolChange={setTool}
          onColorChange={(brushColor) => updateSettings({ brushColor })}
          onSizeChange={(brushSize) => updateSettings({ brushSize })}
          onSmoothingChange={(smoothingMode) => updateSettings({ smoothingMode })}
          onUndo={canvas.undo}
          onRedo={canvas.redo}
          onClear={canvas.clear}
          onExport={canvas.exportPng}
        />

        <CanvasBoard
          canvasRef={canvas.canvasRef}
          tool={tool}
          color={settings.brushColor}
          size={settings.brushSize}
          smoothing={settings.smoothingMode}
          isGenerating={geminiTurn.isGenerating}
          onInitialize={canvas.initializeCanvas}
          onPointerDown={canvas.startDrawing}
          onPointerMove={canvas.continueDrawing}
          onPointerUp={canvas.endDrawing}
        />

        <ControlPanel settings={settings} onUpdate={updateSettings}>
          <StatusPanel
            stage={geminiTurn.stage}
            progress={geminiTurn.progress}
            status={geminiTurn.status}
            error={geminiTurn.error}
            isGenerating={geminiTurn.isGenerating}
            onCancel={geminiTurn.cancel}
          />
          {geminiTurn.pendingQuestion ? (
            <ClarifyingQuestionBox
              question={geminiTurn.pendingQuestion.question}
              disabled={geminiTurn.isGenerating}
              onAnswer={geminiTurn.answerQuestion}
              onIgnore={geminiTurn.ignoreQuestion}
            />
          ) : null}
        </ControlPanel>
      </div>

      <SettingsModal
        open={settingsOpen}
        firstRun={firstRun}
        settings={settings}
        onUpdate={updateSettings}
        onClose={closeSettings}
      />
    </div>
  );
}

export default App;
