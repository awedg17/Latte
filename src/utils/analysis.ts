import type { AppState, Insight, Transaction } from '../types/finance';
import { getCategoryLabel } from '../constants/categories';
import { daysBetween, isToday } from './date';
import { formatMoney } from './currency';
import {
  getBudgetStatuses,
  getMonthlyTransactions,
  getTotalBalance,
  getTotalExpense,
  getTotalIncome,
  getUserTransactions,
  isAdjustmentTransaction
} from './finance';

function pushInsight(list: Insight[], insight: Omit<Insight, 'id'>): void {
  list.push({ ...insight, id: `${insight.type}_${insight.priority}_${insight.title}` });
}

function getExpenseTransactions(transactions: Transaction[]) {
  return transactions.filter(
    (transaction) => transaction.type === 'expense' && !isAdjustmentTransaction(transaction)
  );
}

export function runAnalysis(state: AppState): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();
  const userTransactions = getUserTransactions(state.transactions);
  const monthlyTransactions = getMonthlyTransactions(userTransactions);
  const monthlyExpenses = getExpenseTransactions(monthlyTransactions);
  const income = getTotalIncome(monthlyTransactions);
  const expense = getTotalExpense(monthlyTransactions);
  const totalBalance = getTotalBalance(state.accounts);
  const budgetStatuses = getBudgetStatuses(state);

  if (userTransactions.length === 0) return insights;

  budgetStatuses.forEach((budget) => {
    const categoryLabel = getCategoryLabel(budget.category);

    if (budget.percent >= 100) {
      pushInsight(insights, {
        type: 'alert',
        priority: 100,
        title: `${categoryLabel} budget is over`,
        message: `You are ${formatMoney(budget.spent - budget.limit)} over the limit. Pause spending here or move the budget.`
      });
    } else if (budget.percent >= 80) {
      pushInsight(insights, {
        type: 'warning',
        priority: 90,
        title: `${categoryLabel} budget is almost used`,
        message: `${budget.percent}% has been used. You have ${formatMoney(budget.remaining)} left for this period.`
      });
    }
  });

  if (now.getDate() < 10 && income > 0 && expense > income * 0.5) {
    pushInsight(insights, {
      type: 'warning',
      priority: 82,
      title: 'Fast spending early this month',
      message: `It is only day ${now.getDate()}, but you have already spent ${formatMoney(expense)}. Slow down a bit to stay safe.`
    });
  }

  const todayExpense = monthlyExpenses
    .filter((transaction) => isToday(transaction.date))
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const dailyAverage = expense / Math.max(now.getDate(), 1);

  if (dailyAverage > 0 && todayExpense > dailyAverage * 2) {
    pushInsight(insights, {
      type: 'warning',
      priority: 76,
      title: 'Today spending jumped',
      message: `Today you spent ${formatMoney(todayExpense)}, more than 2x your daily average of ${formatMoney(dailyAverage)}.`
    });
  }

  const smallTransactions = monthlyExpenses.filter((transaction) => transaction.amount < 20_000);

  if (smallTransactions.length >= 10) {
    const totalSmall = smallTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);

    pushInsight(insights, {
      type: 'info',
      priority: 55,
      title: 'Small leaks are adding up',
      message: `${smallTransactions.length} small transactions have become ${formatMoney(totalSmall)}. These are the ones that often go unnoticed.`
    });
  }

  const largeTransaction = monthlyExpenses
    .filter((transaction) => totalBalance > 0 && transaction.amount > totalBalance * 0.3)
    .sort((a, b) => b.amount - a.amount)[0];

  if (largeTransaction) {
    pushInsight(insights, {
      type: 'warning',
      priority: 74,
      title: 'Large transaction detected',
      message: `${getCategoryLabel(largeTransaction.category)} at ${formatMoney(largeTransaction.amount)} is quite large compared to your balance.`
    });
  }

  if (monthlyTransactions.length > 0 && income === 0 && monthlyExpenses.length > 0) {
    pushInsight(insights, {
      type: 'alert',
      priority: 80,
      title: 'No income recorded yet',
      message: 'This month data is incomplete. Add income so Latte can give more accurate insights.'
    });
  }

  if (income > 0 && expense > income) {
    pushInsight(insights, {
      type: 'alert',
      priority: 95,
      title: 'Expense is higher than income',
      message: `You are at a ${formatMoney(expense - income)} deficit this month. This should be the priority.`
    });
  }

  if (income > 0 && expense <= income) {
    const savingRate = ((income - expense) / income) * 100;

    if (savingRate < 10) {
      pushInsight(insights, {
        type: 'warning',
        priority: 68,
        title: 'Low saving rate',
        message: `Your saving rate is ${savingRate.toFixed(1)}%. A healthier target is at least 20%.`
      });
    } else if (savingRate >= 20) {
      pushInsight(insights, {
        type: 'success',
        priority: 20,
        title: 'Healthy saving rate',
        message: `Nice. You kept ${savingRate.toFixed(1)}% of your income this month.`
      });
    }
  }

  if (expense > 0) {
    const categoryTotals = new Map<string, number>();

    monthlyExpenses.forEach((transaction) => {
      categoryTotals.set(transaction.category, (categoryTotals.get(transaction.category) || 0) + transaction.amount);
    });

    Array.from(categoryTotals.entries()).forEach(([category, total]) => {
      const percent = (total / expense) * 100;
      const categoryLabel = getCategoryLabel(category);

      if (percent > 40) {
        pushInsight(insights, {
          type: 'info',
          priority: 50,
          title: `${categoryLabel} dominates your spending`,
          message: `${percent.toFixed(0)}% of this month expense is in ${categoryLabel}. This is the easiest area to control first.`
        });
      }
    });
  }

  const usedBudgetCategories = new Set(monthlyExpenses.map((transaction) => transaction.category));
  const unusedBudgets = state.budgets.filter((budget) => !usedBudgetCategories.has(budget.category));

  if (unusedBudgets.length > 0 && userTransactions.length > 2) {
    pushInsight(insights, {
      type: 'success',
      priority: 18,
      title: 'Some budgets are still untouched',
      message: `${unusedBudgets.slice(0, 2).map((budget) => getCategoryLabel(budget.category)).join(', ')} has not been used this month.`
    });
  }

  const lastTransactionDate = userTransactions
    .map((transaction) => new Date(transaction.date))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  if (lastTransactionDate && daysBetween(now, lastTransactionDate) >= 3) {
    pushInsight(insights, {
      type: 'info',
      priority: 30,
      title: 'No records for 3 days',
      message: 'If you made any transactions, record them now before you forget.'
    });
  }

  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);

  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(now.getDate() - 14);

  const sumExpense = (transactions: Transaction[]) =>
    getExpenseTransactions(transactions).reduce((sum, transaction) => sum + transaction.amount, 0);

  const thisWeekExpense = sumExpense(userTransactions.filter((transaction) => new Date(transaction.date) >= weekAgo));
  const lastWeekExpense = sumExpense(
    userTransactions.filter((transaction) => new Date(transaction.date) >= twoWeeksAgo && new Date(transaction.date) < weekAgo)
  );

  if (lastWeekExpense > 0 && thisWeekExpense > lastWeekExpense * 1.5) {
    pushInsight(insights, {
      type: 'warning',
      priority: 64,
      title: 'This week is more expensive',
      message: `Spending is up ${((thisWeekExpense / lastWeekExpense - 1) * 100).toFixed(0)}% compared to last week.`
    });
  }

  const transfers = monthlyTransactions.filter((transaction) => transaction.type === 'transfer');

  if (transfers.length >= 5) {
    pushInsight(insights, {
      type: 'info',
      priority: 38,
      title: 'Frequent transfers detected',
      message: `${transfers.length} transfers this month. Check if your account structure can be simpler.`
    });
  }

  const totalFee = transfers.reduce((sum, transaction) => sum + (transaction.fee || 0), 0);

  if (expense > 0 && totalFee > expense * 0.05) {
    pushInsight(insights, {
      type: 'warning',
      priority: 57,
      title: 'Transfer fees are getting high',
      message: `Admin fees this month reached ${formatMoney(totalFee)}. Try using a cheaper transfer route.`
    });
  }

  if (insights.length === 0 && userTransactions.length > 0) {
    pushInsight(insights, {
      type: 'success',
      priority: 10,
      title: 'Your money looks stable',
      message: 'No dangerous pattern detected yet. Keep this rhythm going.'
    });
  }

  return insights.sort((a, b) => b.priority - a.priority).slice(0, 3);
}