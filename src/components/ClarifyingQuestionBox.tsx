import { useState } from 'react';

type ClarifyingQuestionBoxProps = {
  question: string;
  disabled: boolean;
  onAnswer: (answer: string) => void;
  onIgnore: () => void;
};

export function ClarifyingQuestionBox({ question, disabled, onAnswer, onIgnore }: ClarifyingQuestionBoxProps) {
  const [answer, setAnswer] = useState('');

  return (
    <section className="rounded-md border border-indigo-400/30 bg-indigo-500/10 p-3">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-indigo-200">Quick question</h2>
      <p className="mt-2 text-sm leading-5 text-slate-100">{question}</p>
      <div className="mt-3 flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
          value={answer}
          disabled={disabled}
          placeholder="Short answer"
          onChange={(event) => setAnswer(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && answer.trim()) onAnswer(answer);
          }}
        />
        <button
          className="rounded-md bg-indigo-400 px-3 py-2 text-sm font-medium text-slate-950 hover:bg-indigo-300 disabled:opacity-50"
          type="button"
          disabled={disabled || !answer.trim()}
          onClick={() => onAnswer(answer)}
        >
          Answer
        </button>
        <button
          className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          type="button"
          disabled={disabled}
          onClick={onIgnore}
        >
          Ignore
        </button>
      </div>
    </section>
  );
}
