import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { updatesRepository } from '@/db';

export type HazardKey = 'gasSmell' | 'liveWires' | 'wallCrack' | 'risingWater';

export type SafetyAnswers = Record<HazardKey, boolean | null>;

export const HAZARD_QUESTIONS: { key: HazardKey; label: string; detail: string }[] = [
  {
    key: 'gasSmell',
    label: 'Gas smell?',
    detail: 'Do you smell gas, sulfur, or hear a hissing pipe?',
  },
  {
    key: 'liveWires',
    label: 'Live wires?',
    detail: 'Are there downed, sparking, or exposed electrical wires?',
  },
  {
    key: 'wallCrack',
    label: 'Wall cracks?',
    detail: 'Are there deep cracks, leaning walls, or sagging ceilings?',
  },
  {
    key: 'risingWater',
    label: 'Rising water?',
    detail: 'Is floodwater pooling, moving, or rising inside or outside?',
  },
];

const INITIAL_ANSWERS: SafetyAnswers = {
  gasSmell: null,
  liveWires: null,
  wallCrack: null,
  risingWater: null,
};

type SafetyContextValue = {
  answers: SafetyAnswers;
  hasHazard: boolean;
  allAnswered: boolean;
  isCaptureBlocked: boolean;
  flaggedHazards: string[];
  setAnswer: (key: HazardKey, value: boolean) => void;
  resetCheck: () => void;
};

const SafetyContext = createContext<SafetyContextValue | null>(null);

export function SafetyProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<SafetyAnswers>(INITIAL_ANSWERS);

  const setAnswer = useCallback((key: HazardKey, value: boolean) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: value };
      const label = HAZARD_QUESTIONS.find((q) => q.key === key)?.label ?? key;

      if (value) {
        // Best-effort log to SQLite updates table without blocking safety UI
        void updatesRepository
          .create({
            category: 'safety',
            message: `DO NOT ENTER — Hazard reported: ${label}`,
          })
          .catch(() => {
            // Ignore DB errors so safety check never fails
          });
      }

      return next;
    });
  }, []);

  const resetCheck = useCallback(() => {
    setAnswers(INITIAL_ANSWERS);
  }, []);

  const value = useMemo<SafetyContextValue>(() => {
    const flaggedHazards = HAZARD_QUESTIONS.filter((q) => answers[q.key] === true).map(
      (q) => q.label.replace('?', '')
    );
    const hasHazard = flaggedHazards.length > 0;
    const allAnswered = HAZARD_QUESTIONS.every((q) => answers[q.key] !== null);

    return {
      answers,
      hasHazard,
      allAnswered,
      isCaptureBlocked: hasHazard,
      flaggedHazards,
      setAnswer,
      resetCheck,
    };
  }, [answers, setAnswer, resetCheck]);

  return <SafetyContext.Provider value={value}>{children}</SafetyContext.Provider>;
}

export function useSafety(): SafetyContextValue {
  const ctx = useContext(SafetyContext);
  if (!ctx) {
    throw new Error('useSafety must be used inside <SafetyProvider>');
  }
  return ctx;
}
