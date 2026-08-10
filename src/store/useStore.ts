import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ModuleType = 'Dienstgrade' | 'NATO-Alphabet' | 'Allgemeinwissen' | 'CAT-Test';
export type ViewType = 'library' | 'onboarding' | 'training' | 'results' | 'profile' | 'weaknesses' | 'strava';

export interface SessionResult {
  id: string;
  module: ModuleType;
  date: string;
  score: number;
  total: number;
  xpEarned: number;
  wrongAnswerIds: string[];
}

export interface WeaknessEntry {
  questionId: string;
  module: ModuleType;
  wrongCount: number;
  lastSeen: string;
}

export interface OnboardingConfig {
  module: ModuleType;
  branch?: string; // for Dienstgrade
  category?: string[]; // for CAT-Test
  questionCount?: number;
  mode?: 'multipleChoice' | 'flashcard' | 'typing';
}

export interface AppState {
  // Navigation
  currentView: ViewType;
  currentModule: ModuleType | null;
  onboardingConfig: OnboardingConfig | null;

  // Profile / XP
  totalXP: number;
  sessionHistory: SessionResult[];

  // Weaknesses tracking
  weaknesses: WeaknessEntry[];

  // Current session state (transient – not persisted fully)
  currentSessionConfig: OnboardingConfig | null;

  // Actions
  setView: (view: ViewType) => void;
  startOnboarding: (module: ModuleType) => void;
  startTraining: (config: OnboardingConfig) => void;
  finishSession: (result: Omit<SessionResult, 'id' | 'date'>) => void;
  addWeakness: (questionId: string, module: ModuleType) => void;
  clearWeakness: (questionId: string) => void;
  resetAll: () => void;
}

const getRankLabel = (xp: number) => {
  if (xp < 100) return 'Rekrut';
  if (xp < 300) return 'Schütze';
  if (xp < 600) return 'Gefreiter';
  if (xp < 1000) return 'Obergefreiter';
  if (xp < 2000) return 'Unteroffizier';
  if (xp < 4000) return 'Feldwebel';
  return 'Oberfeldwebel';
};

export { getRankLabel };

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      currentView: 'library',
      currentModule: null,
      onboardingConfig: null,
      totalXP: 0,
      sessionHistory: [],
      weaknesses: [],
      currentSessionConfig: null,

      setView: (view) => set({ currentView: view }),

      startOnboarding: (module) =>
        set({ currentModule: module, currentView: 'onboarding', onboardingConfig: { module } }),

      startTraining: (config) =>
        set({ currentSessionConfig: config, currentView: 'training' }),

      finishSession: (result) =>
        set((state) => {
          const session: SessionResult = {
            ...result,
            id: Date.now().toString(),
            date: new Date().toISOString(),
          };
          return {
            totalXP: state.totalXP + result.xpEarned,
            sessionHistory: [session, ...state.sessionHistory].slice(0, 50),
            currentView: 'results',
          };
        }),

      addWeakness: (questionId, module) =>
        set((state) => {
          const existing = state.weaknesses.find(w => w.questionId === questionId);
          if (existing) {
            return {
              weaknesses: state.weaknesses.map(w =>
                w.questionId === questionId
                  ? { ...w, wrongCount: w.wrongCount + 1, lastSeen: new Date().toISOString() }
                  : w
              ),
            };
          }
          return {
            weaknesses: [
              ...state.weaknesses,
              { questionId, module, wrongCount: 1, lastSeen: new Date().toISOString() },
            ],
          };
        }),

      clearWeakness: (questionId) =>
        set((state) => ({
          weaknesses: state.weaknesses.filter(w => w.questionId !== questionId),
        })),

      resetAll: () =>
        set({
          totalXP: 0,
          sessionHistory: [],
          weaknesses: [],
          currentView: 'library',
          currentModule: null,
        }),
    }),
    {
      name: 'bundeswehr-app-storage',
      partialize: (state) => ({
        totalXP: state.totalXP,
        sessionHistory: state.sessionHistory,
        weaknesses: state.weaknesses,
      }),
    }
  )
);
