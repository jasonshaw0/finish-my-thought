import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_IMAGE_MODEL, DEFAULT_REASONING_MODEL } from '../lib/models';
import type { AppSettings } from '../types/app';

const SETTINGS_KEY = 'finish-my-thought-settings';
const API_KEY_KEY = 'finish-my-thought-api-key';

type StoredSettings = Omit<AppSettings, 'apiKey'>;

const defaultStoredSettings: StoredSettings = {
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

export function useSettings() {
  const [storedSettings, setStoredSettings] = useState<StoredSettings>(() => loadStoredSettings());
  const [sessionApiKey, setSessionApiKey] = useState(() =>
    storedSettings.saveApiKeyLocally ? window.localStorage.getItem(API_KEY_KEY) ?? '' : '',
  );

  const settings: AppSettings = useMemo(
    () => ({
      ...storedSettings,
      apiKey: sessionApiKey,
    }),
    [sessionApiKey, storedSettings],
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setStoredSettings((current) => {
      const next: StoredSettings = {
        ...current,
        ...omitApiKey(patch),
      };

      if (patch.apiKey !== undefined) {
        setSessionApiKey(patch.apiKey);
        if (next.saveApiKeyLocally) {
          window.localStorage.setItem(API_KEY_KEY, patch.apiKey);
        }
      }

      if (patch.saveApiKeyLocally !== undefined) {
        if (patch.saveApiKeyLocally) {
          window.localStorage.setItem(API_KEY_KEY, patch.apiKey ?? sessionApiKey);
        } else {
          window.localStorage.removeItem(API_KEY_KEY);
        }
      }

      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, [sessionApiKey]);

  return { settings, updateSettings };
}

function loadStoredSettings(): StoredSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultStoredSettings;
    return { ...defaultStoredSettings, ...(JSON.parse(raw) as Partial<StoredSettings>) };
  } catch {
    return defaultStoredSettings;
  }
}

function omitApiKey(patch: Partial<AppSettings>): Partial<StoredSettings> {
  const rest: Partial<AppSettings> = { ...patch };
  delete rest.apiKey;
  return rest;
}
