import type { AppState } from '../types/finance';

const STORAGE_KEY = 'camel_finance_data_v1';

export const defaultState: AppState = {
  accounts: [],
  transactions: [],
  budgets: [],
  budgetPlan: {
    limit: 0,
    period: 'monthly'
  },
  settings: {
    theme: 'light',
    privacy: false,
    language: 'en'
  }
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;

    const parsed = JSON.parse(raw) as Partial<AppState>;

    return {
      ...defaultState,
      ...parsed,
      budgetPlan: {
        ...defaultState.budgetPlan,
        ...(parsed.budgetPlan || {})
      },
      budgets: (parsed.budgets || []).map((budget) => ({
        ...budget,
        period: budget.period || parsed.budgetPlan?.period || defaultState.budgetPlan.period
      })),
      settings: {
        ...defaultState.settings,
        ...(parsed.settings || {}),
        language: 'en'
      }
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportState(state: AppState): void {
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = `latte-backup-${date}.json`;
  anchor.click();

  URL.revokeObjectURL(url);
}