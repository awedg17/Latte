export type TransactionType = 'income' | 'expense' | 'transfer';
export type ThemeMode = 'light' | 'dark';
export type PageId = 'home' | 'wallet' | 'budget' | 'insights' | 'settings';
export type InsightType = 'alert' | 'warning' | 'info' | 'success';
export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

export interface Account {
  id: string;
  name: string;
  balance: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
  note?: string;
  accountId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  fee?: number;
  createdAt: string;
}

export interface BudgetPlan {
  limit: number;
  period: BudgetPeriod;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  period: BudgetPeriod;
}

export interface Settings {
  theme: ThemeMode;
  privacy: boolean;
  language: 'id' | 'en';
}

export interface AppState {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  budgetPlan: BudgetPlan;
  settings: Settings;
}

export interface BudgetStatus extends Budget {
  spent: number;
  remaining: number;
  percent: number;
}

export interface Insight {
  id: string;
  type: InsightType;
  title: string;
  message: string;
  priority: number;
}

export interface NewTransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
  note?: string;
  accountId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  fee?: number;
}
