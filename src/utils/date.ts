import type { BudgetPeriod } from '../types/finance';

export function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatShortDate(date: string): string {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function isSameMonth(date: string, base = new Date()): boolean {
  const value = new Date(date);
  return value.getMonth() === base.getMonth() && value.getFullYear() === base.getFullYear();
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function startOfWeek(date: Date): Date {
  const copy = startOfDay(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export function isSameWeek(date: string, base = new Date()): boolean {
  const value = new Date(date);
  const start = startOfWeek(base);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return value >= start && value < end;
}

export function isSameYear(date: string, base = new Date()): boolean {
  return new Date(date).getFullYear() === base.getFullYear();
}

export function isInCurrentPeriod(date: string, period: BudgetPeriod, base = new Date()): boolean {
  if (period === 'weekly') return isSameWeek(date, base);
  if (period === 'yearly') return isSameYear(date, base);
  return isSameMonth(date, base);
}

export function getPeriodLabel(period: BudgetPeriod): string {
  if (period === 'weekly') return 'mingguan';
  if (period === 'yearly') return 'tahunan';
  return 'bulanan';
}

export function isToday(date: string): boolean {
  return new Date(date).toDateString() === new Date().toDateString();
}

export function daysBetween(a: Date, b: Date): number {
  return Math.abs(a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24);
}

export function inputValueFromDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return todayInputValue();
  return date.toISOString().slice(0, 10);
}
