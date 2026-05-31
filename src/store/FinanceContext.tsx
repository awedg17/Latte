import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { Account, AppState, Budget, BudgetPeriod, NewTransactionInput, Settings, Transaction } from '../types/finance';
import { defaultState, loadState, saveState } from '../utils/storage';
import { ADJUSTMENT_CATEGORY, accountHasTransactions, applyTransaction, getAllocatedBudgetTotal, reverseTransaction } from '../utils/finance';
import { formatMoney } from '../utils/currency';
import { generateId } from '../utils/id';

type FinanceAction =
  | { type: 'ADD_ACCOUNT'; payload: { name: string; balance: number } }
  | { type: 'UPDATE_ACCOUNT'; payload: { accountId: string; name: string; balance: number } }
  | { type: 'DELETE_ACCOUNT'; payload: { accountId: string } }
  | { type: 'ADD_TRANSACTION'; payload: NewTransactionInput }
  | { type: 'UPDATE_TRANSACTION'; payload: { transactionId: string; input: NewTransactionInput } }
  | { type: 'DELETE_TRANSACTION'; payload: { transactionId: string } }
  | { type: 'SET_BUDGET_PLAN'; payload: { limit: number; period: BudgetPeriod } }
  | { type: 'UPSERT_BUDGET'; payload: { category: string; limit: number } }
  | { type: 'UPDATE_BUDGET'; payload: { budgetId: string; category: string; limit: number } }
  | { type: 'DELETE_BUDGET'; payload: { budgetId: string } }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }
  | { type: 'IMPORT_STATE'; payload: AppState }
  | { type: 'RESET_STATE' };

interface FinanceContextValue {
  state: AppState;
  addAccount: (name: string, balance: number) => void;
  updateAccount: (accountId: string, name: string, balance: number) => { ok: boolean; message?: string };
  deleteAccount: (accountId: string) => { ok: boolean; message?: string };
  addTransaction: (input: NewTransactionInput) => { ok: boolean; message?: string };
  updateTransaction: (transactionId: string, input: NewTransactionInput) => { ok: boolean; message?: string };
  deleteTransaction: (transactionId: string) => void;
  setBudgetPlan: (limit: number, period: BudgetPeriod) => { ok: boolean; message?: string };
  upsertBudget: (category: string, limit: number) => { ok: boolean; message?: string };
  updateBudget: (budgetId: string, category: string, limit: number) => { ok: boolean; message?: string };
  deleteBudget: (budgetId: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  importData: (state: AppState) => void;
  resetData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function financeReducer(state: AppState, action: FinanceAction): AppState {
  switch (action.type) {
    case 'ADD_ACCOUNT': {
      const account: Account = {
        id: generateId('acc'),
        name: action.payload.name,
        balance: action.payload.balance,
        createdAt: new Date().toISOString()
      };
      return { ...state, accounts: [account, ...state.accounts] };
    }

    case 'UPDATE_ACCOUNT': {
      const currentAccount = state.accounts.find(
        (account) => account.id === action.payload.accountId
      );

      if (!currentAccount) return state;

      const nextBalance = action.payload.balance;
      const balanceDelta = nextBalance - currentAccount.balance;

      const accounts = state.accounts.map((account) =>
        account.id === action.payload.accountId
          ? {
              ...account,
              name: action.payload.name,
              balance: nextBalance
            }
          : account
      );

      if (balanceDelta === 0) {
        return {
          ...state,
          accounts
        };
      }

      const adjustmentTransaction: Transaction = {
        id: generateId('tx'),
        type: balanceDelta > 0 ? 'income' : 'expense',
        amount: Math.abs(balanceDelta),
        category: ADJUSTMENT_CATEGORY,
        accountId: action.payload.accountId,
        date: new Date().toISOString(),
        note:
          balanceDelta > 0
            ? 'Balance increased'
            : 'Balance decreased',
        createdAt: new Date().toISOString()
      };

      return {
        ...state,
        accounts,
        transactions: [adjustmentTransaction, ...state.transactions]
      };
    }

    case 'DELETE_ACCOUNT': {
      return {
        ...state,
        accounts: state.accounts.filter((account) => account.id !== action.payload.accountId)
      };
    }

    case 'ADD_TRANSACTION': {
      return applyTransaction(state, action.payload);
    }

    case 'UPDATE_TRANSACTION': {
      const withoutOld = reverseTransaction(state, action.payload.transactionId);
      return applyTransaction(withoutOld, action.payload.input, action.payload.transactionId);
    }

    case 'DELETE_TRANSACTION': {
      return reverseTransaction(state, action.payload.transactionId);
    }

    case 'SET_BUDGET_PLAN': {
      return {
        ...state,
        budgetPlan: action.payload,
        budgets: state.budgets.map((budget) => ({ ...budget, period: action.payload.period }))
      };
    }

    case 'UPSERT_BUDGET': {
      const existing = state.budgets.find((budget) => budget.category === action.payload.category);
      const nextBudget: Budget = existing
        ? { ...existing, limit: action.payload.limit, period: state.budgetPlan.period }
        : {
            id: generateId('budget'),
            category: action.payload.category,
            limit: action.payload.limit,
            period: state.budgetPlan.period
          };

      return {
        ...state,
        budgets: existing
          ? state.budgets.map((budget) => (budget.id === existing.id ? nextBudget : budget))
          : [nextBudget, ...state.budgets]
      };
    }

    case 'UPDATE_BUDGET': {
      return {
        ...state,
        budgets: state.budgets.map((budget) =>
          budget.id === action.payload.budgetId
            ? { ...budget, category: action.payload.category, limit: action.payload.limit, period: state.budgetPlan.period }
            : budget
        )
      };
    }

    case 'DELETE_BUDGET': {
      return { ...state, budgets: state.budgets.filter((budget) => budget.id !== action.payload.budgetId) };
    }

    case 'UPDATE_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.payload } };
    }

    case 'IMPORT_STATE': {
      return {
        ...defaultState,
        ...action.payload,
        budgetPlan: {
          ...defaultState.budgetPlan,
          ...(action.payload.budgetPlan || {})
        },
        budgets: (action.payload.budgets || []).map((budget) => ({
          ...budget,
          period: budget.period || action.payload.budgetPlan?.period || defaultState.budgetPlan.period
        })),
        settings: {
          ...defaultState.settings,
          ...(action.payload.settings || {})
        }
      };
    }

    case 'RESET_STATE': {
      return defaultState;
    }

    default:
      return state;
  }
}

function validateBudgetLimit(state: AppState, limit: number, budgetIdToIgnore?: string) {
  if (!Number.isFinite(state.budgetPlan.limit) || state.budgetPlan.limit <= 0) {
    return { ok: false, message: 'Set a total budget before adding category limits.' };
  }

  const allocatedWithoutCurrent = state.budgets
    .filter((budget) => budget.id !== budgetIdToIgnore)
    .reduce((sum, budget) => sum + budget.limit, 0);

  const nextTotal = allocatedWithoutCurrent + limit;

  if (nextTotal > state.budgetPlan.limit) {
    const over = nextTotal - state.budgetPlan.limit;
    return { ok: false, message: `Category budget exceeds the limit by ${formatMoney(over)}.` };
  }

  return { ok: true };
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme;
  }, [state.settings.theme]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      state,
      addAccount: (name, balance) => dispatch({ type: 'ADD_ACCOUNT', payload: { name, balance } }),
      updateAccount: (accountId, name, balance) => {
        const cleanName = name.trim();
        if (!cleanName) return { ok: false, message: 'Account name is required.' };
        if (!Number.isFinite(balance)) return { ok: false, message: 'Account balance is not valid yet.' };
        dispatch({ type: 'UPDATE_ACCOUNT', payload: { accountId, name: cleanName, balance } });
        return { ok: true };
      },
      deleteAccount: (accountId) => {
        if (accountHasTransactions(state, accountId)) {
          return { ok: false, message: 'This account still has transaction history. Delete related transactions first.' };
        }
        dispatch({ type: 'DELETE_ACCOUNT', payload: { accountId } });
        return { ok: true };
      },
      addTransaction: (input) => {
        try {
          dispatch({ type: 'ADD_TRANSACTION', payload: input });
          return { ok: true };
        } catch (error) {
          return { ok: false, message: error instanceof Error ? error.message : 'Failed to save transaction.' };
        }
      },
      updateTransaction: (transactionId, input) => {
        try {
          dispatch({ type: 'UPDATE_TRANSACTION', payload: { transactionId, input } });
          return { ok: true };
        } catch (error) {
          return { ok: false, message: error instanceof Error ? error.message : 'Failed to update transaction.' };
        }
      },
      deleteTransaction: (transactionId) => dispatch({ type: 'DELETE_TRANSACTION', payload: { transactionId } }),
      setBudgetPlan: (limit, period) => {
        if (!Number.isFinite(limit) || limit <= 0) {
          return { ok: false, message: 'Total budget is not valid yet.' };
        }

        const allocated = getAllocatedBudgetTotal(state);
        if (allocated > limit) {
          return {
            ok: false,
            message: `Category allocations already total ${formatMoney(allocated)}. Increase the total budget or reduce category limits first.`
          };
        }

        dispatch({ type: 'SET_BUDGET_PLAN', payload: { limit, period } });
        return { ok: true };
      },
      upsertBudget: (category, limit) => {
        const existing = state.budgets.find((budget) => budget.category === category);
        const validation = validateBudgetLimit(state, limit, existing?.id);
        if (!validation.ok) return validation;

        dispatch({ type: 'UPSERT_BUDGET', payload: { category, limit } });
        return { ok: true };
      },
      updateBudget: (budgetId, category, limit) => {
        const duplicate = state.budgets.find((budget) => budget.id !== budgetId && budget.category === category);
        if (duplicate) return { ok: false, message: 'This category already has a budget. Choose another category.' };

        const validation = validateBudgetLimit(state, limit, budgetId);
        if (!validation.ok) return validation;

        dispatch({ type: 'UPDATE_BUDGET', payload: { budgetId, category, limit } });
        return { ok: true };
      },
      deleteBudget: (budgetId) => dispatch({ type: 'DELETE_BUDGET', payload: { budgetId } }),
      updateSettings: (settings) => dispatch({ type: 'UPDATE_SETTINGS', payload: settings }),
      importData: (nextState) => dispatch({ type: 'IMPORT_STATE', payload: nextState }),
      resetData: () => dispatch({ type: 'RESET_STATE' })
    }),
    [state]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used inside FinanceProvider');
  return context;
}