import type { Account, AppState, BudgetStatus, NewTransactionInput, Transaction } from '../types/finance';
import { generateId } from './id';
import { isInCurrentPeriod, isSameMonth } from './date';

export const ADJUSTMENT_CATEGORY = 'Adjustment';
export const LEGACY_ADJUSTMENT_CATEGORY = 'Penyesuaian';

export function isAdjustmentTransaction(transaction: Transaction): boolean {
  return (
    transaction.category === ADJUSTMENT_CATEGORY ||
    transaction.category === LEGACY_ADJUSTMENT_CATEGORY
  );
}

export function getUserTransactions(transactions: Transaction[]): Transaction[] {
  return transactions.filter((transaction) => !isAdjustmentTransaction(transaction));
}

export function getTotalBalance(accounts: Account[]): number {
  return accounts.reduce((sum, account) => sum + account.balance, 0);
}

export function getMonthlyTransactions(transactions: Transaction[]): Transaction[] {
  return transactions.filter((transaction) => isSameMonth(transaction.date));
}

export function getTotalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((transaction) => transaction.type === 'income' && !isAdjustmentTransaction(transaction))
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

export function getTotalExpense(transactions: Transaction[]): number {
  return transactions
    .filter((transaction) => transaction.type === 'expense' && !isAdjustmentTransaction(transaction))
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

export function getAllocatedBudgetTotal(state: AppState): number {
  return state.budgets.reduce((sum, budget) => sum + budget.limit, 0);
}

export function getBudgetRemainingToAllocate(state: AppState): number {
  return Math.max(state.budgetPlan.limit - getAllocatedBudgetTotal(state), 0);
}

export function getBudgetTransactions(state: AppState): Transaction[] {
  return state.transactions.filter((transaction) => isInCurrentPeriod(transaction.date, state.budgetPlan.period));
}

export function getBudgetStatuses(state: AppState): BudgetStatus[] {
  const periodTransactions = getBudgetTransactions(state);

  return state.budgets.map((budget) => {
    const spent = periodTransactions
      .filter(
        (transaction) =>
          transaction.type === 'expense' &&
          transaction.category === budget.category &&
          !isAdjustmentTransaction(transaction)
      )
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    const percent = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;

    return {
      ...budget,
      period: state.budgetPlan.period,
      spent,
      remaining: budget.limit - spent,
      percent
    };
  });
}

export function createTransaction(input: NewTransactionInput, id?: string): Transaction {
  return {
    id: id || generateId('tx'),
    createdAt: new Date().toISOString(),
    ...input
  };
}

function updateAccountBalance(accounts: Account[], accountId: string, delta: number): Account[] {
  return accounts.map((account) =>
    account.id === accountId ? { ...account, balance: account.balance + delta } : account
  );
}

export function applyTransaction(state: AppState, input: NewTransactionInput, transactionId?: string): AppState {
  const transaction = createTransaction(input, transactionId);
  let accounts = [...state.accounts];

  if (transaction.type === 'income') {
    if (!transaction.accountId) throw new Error('Choose a destination account.');
    accounts = updateAccountBalance(accounts, transaction.accountId, transaction.amount);
  }

  if (transaction.type === 'expense') {
    if (!transaction.accountId) throw new Error('Choose a source account.');
    accounts = updateAccountBalance(accounts, transaction.accountId, -transaction.amount);
  }

  if (transaction.type === 'transfer') {
    if (!transaction.fromAccountId || !transaction.toAccountId) throw new Error('Choose transfer accounts.');
    if (transaction.fromAccountId === transaction.toAccountId) throw new Error('Source and destination accounts cannot be the same.');

    const fee = transaction.fee || 0;
    accounts = updateAccountBalance(accounts, transaction.fromAccountId, -transaction.amount - fee);
    accounts = updateAccountBalance(accounts, transaction.toAccountId, transaction.amount);
  }

  return {
    ...state,
    accounts,
    transactions: [transaction, ...state.transactions]
  };
}

export function reverseTransaction(state: AppState, transactionId: string): AppState {
  const transaction = state.transactions.find((item) => item.id === transactionId);
  if (!transaction) return state;

  let accounts = [...state.accounts];

  if (transaction.type === 'income' && transaction.accountId) {
    accounts = updateAccountBalance(accounts, transaction.accountId, -transaction.amount);
  }

  if (transaction.type === 'expense' && transaction.accountId) {
    accounts = updateAccountBalance(accounts, transaction.accountId, transaction.amount);
  }

  if (transaction.type === 'transfer' && transaction.fromAccountId && transaction.toAccountId) {
    const fee = transaction.fee || 0;
    accounts = updateAccountBalance(accounts, transaction.fromAccountId, transaction.amount + fee);
    accounts = updateAccountBalance(accounts, transaction.toAccountId, -transaction.amount);
  }

  return {
    ...state,
    accounts,
    transactions: state.transactions.filter((item) => item.id !== transactionId)
  };
}

export function accountHasTransactions(state: AppState, accountId: string): boolean {
  return state.transactions.some(
    (transaction) =>
      transaction.accountId === accountId ||
      transaction.fromAccountId === accountId ||
      transaction.toAccountId === accountId
  );
}