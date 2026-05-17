import type { AppState, Insight, Transaction } from '../types/finance';
import { EXPENSE_CATEGORIES } from '../constants/categories';
import { daysBetween, isSameMonth, isToday } from './date';
import { formatMoney } from './currency';
import { getBudgetStatuses, getMonthlyTransactions, getTotalBalance, getTotalExpense, getTotalIncome } from './finance';

function pushInsight(list: Insight[], insight: Omit<Insight, 'id'>): void {
  list.push({ ...insight, id: `${insight.type}_${insight.priority}_${insight.title}` });
}

export function runAnalysis(state: AppState): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();
  const monthlyTransactions = getMonthlyTransactions(state.transactions);
  const income = getTotalIncome(monthlyTransactions);
  const expense = getTotalExpense(monthlyTransactions);
  const totalBalance = getTotalBalance(state.accounts);
  const budgetStatuses = getBudgetStatuses(state);

  budgetStatuses.forEach((budget) => {
    if (budget.percent >= 100) {
      pushInsight(insights, {
        type: 'alert',
        priority: 100,
        title: `Budget ${budget.category} jebol`,
        message: `Pengeluaran sudah lewat ${formatMoney(budget.spent - budget.limit)} dari limit. Stop dulu atau pindahkan budget.`
      });
    } else if (budget.percent >= 80) {
      pushInsight(insights, {
        type: 'warning',
        priority: 90,
        title: `Budget ${budget.category} hampir habis`,
        message: `Sudah terpakai ${budget.percent}%. Sisa ${formatMoney(budget.remaining)} untuk bulan ini.`
      });
    }
  });

  if (now.getDate() < 10 && income > 0 && expense > income * 0.5) {
    pushInsight(insights, {
      type: 'warning',
      priority: 82,
      title: 'Awal bulan terlalu ngebut',
      message: `Baru tanggal ${now.getDate()}, tapi pengeluaran sudah ${formatMoney(expense)}. Rem sedikit biar aman.`
    });
  }

  const todayExpense = monthlyTransactions
    .filter((transaction) => transaction.type === 'expense' && isToday(transaction.date))
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const dailyAverage = expense / Math.max(now.getDate(), 1);

  if (dailyAverage > 0 && todayExpense > dailyAverage * 2) {
    pushInsight(insights, {
      type: 'warning',
      priority: 76,
      title: 'Pengeluaran hari ini melonjak',
      message: `Hari ini ${formatMoney(todayExpense)}, lebih dari 2x rata-rata harian ${formatMoney(dailyAverage)}.`
    });
  }

  const smallTransactions = monthlyTransactions.filter(
    (transaction) => transaction.type === 'expense' && transaction.amount < 20_000
  );

  if (smallTransactions.length >= 10) {
    const totalSmall = smallTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    pushInsight(insights, {
      type: 'info',
      priority: 55,
      title: 'Bocor kecil-kecil',
      message: `${smallTransactions.length} transaksi kecil sudah jadi ${formatMoney(totalSmall)}. Ini yang sering ga kerasa.`
    });
  }

  const largeTransaction = monthlyTransactions
    .filter((transaction) => transaction.type === 'expense' && totalBalance > 0 && transaction.amount > totalBalance * 0.3)
    .sort((a, b) => b.amount - a.amount)[0];

  if (largeTransaction) {
    pushInsight(insights, {
      type: 'warning',
      priority: 74,
      title: 'Transaksi besar terdeteksi',
      message: `${largeTransaction.category} sebesar ${formatMoney(largeTransaction.amount)} lumayan besar dibanding saldo.`
    });
  }

  if (monthlyTransactions.length > 0 && income === 0) {
    pushInsight(insights, {
      type: 'alert',
      priority: 80,
      title: 'Belum ada pemasukan',
      message: 'Data bulan ini belum lengkap. Catat income supaya insight lebih akurat.'
    });
  }

  if (income > 0 && expense > income) {
    pushInsight(insights, {
      type: 'alert',
      priority: 95,
      title: 'Pengeluaran lebih besar dari pemasukan',
      message: `Defisit ${formatMoney(expense - income)} bulan ini. Ini harus jadi prioritas.`
    });
  }

  if (income > 0 && expense <= income) {
    const savingRate = ((income - expense) / income) * 100;
    if (savingRate < 10) {
      pushInsight(insights, {
        type: 'warning',
        priority: 68,
        title: 'Saving rate rendah',
        message: `Saving rate baru ${savingRate.toFixed(1)}%. Target sehat minimal 20%.`
      });
    } else if (savingRate >= 20) {
      pushInsight(insights, {
        type: 'success',
        priority: 20,
        title: 'Saving rate sehat',
        message: `Mantap. Kamu berhasil tahan ${savingRate.toFixed(1)}% dari pemasukan bulan ini.`
      });
    }
  }

  if (expense > 0) {
    const categoryTotals = new Map<string, number>();
    monthlyTransactions
      .filter((transaction) => transaction.type === 'expense')
      .forEach((transaction) => categoryTotals.set(transaction.category, (categoryTotals.get(transaction.category) || 0) + transaction.amount));

    Array.from(categoryTotals.entries()).forEach(([category, total]) => {
      const percent = (total / expense) * 100;
      if (percent > 40) {
        pushInsight(insights, {
          type: 'info',
          priority: 50,
          title: `${category} mendominasi`,
          message: `${percent.toFixed(0)}% pengeluaran bulan ini ada di ${category}. Ini titik paling enak buat dikontrol.`
        });
      }
    });
  }

  const usedBudgetCategories = new Set(
    monthlyTransactions.filter((transaction) => transaction.type === 'expense').map((transaction) => transaction.category)
  );
  const unusedBudgets = state.budgets.filter((budget) => !usedBudgetCategories.has(budget.category));

  if (unusedBudgets.length > 0 && state.transactions.length > 2) {
    pushInsight(insights, {
      type: 'success',
      priority: 18,
      title: 'Ada budget yang masih aman',
      message: `${unusedBudgets.slice(0, 2).map((budget) => budget.category).join(', ')} belum kepakai bulan ini.`
    });
  }

  const lastTransactionDate = state.transactions
    .map((transaction) => new Date(transaction.date))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  if (lastTransactionDate && daysBetween(now, lastTransactionDate) >= 3) {
    pushInsight(insights, {
      type: 'info',
      priority: 30,
      title: 'Sudah 3 hari tidak mencatat',
      message: 'Kalau memang ada transaksi, catat sekarang sebelum lupa.'
    });
  }

  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(now.getDate() - 14);

  const sumExpense = (transactions: Transaction[]) =>
    transactions.filter((transaction) => transaction.type === 'expense').reduce((sum, transaction) => sum + transaction.amount, 0);

  const thisWeekExpense = sumExpense(state.transactions.filter((transaction) => new Date(transaction.date) >= weekAgo));
  const lastWeekExpense = sumExpense(
    state.transactions.filter((transaction) => new Date(transaction.date) >= twoWeeksAgo && new Date(transaction.date) < weekAgo)
  );

  if (lastWeekExpense > 0 && thisWeekExpense > lastWeekExpense * 1.5) {
    pushInsight(insights, {
      type: 'warning',
      priority: 64,
      title: 'Minggu ini lebih boros',
      message: `Naik ${((thisWeekExpense / lastWeekExpense - 1) * 100).toFixed(0)}% dibanding minggu lalu.`
    });
  }

  const transfers = monthlyTransactions.filter((transaction) => transaction.type === 'transfer');
  if (transfers.length >= 5) {
    pushInsight(insights, {
      type: 'info',
      priority: 38,
      title: 'Transfer cukup sering',
      message: `${transfers.length} transfer bulan ini. Cek lagi apakah struktur akunmu sudah simpel.`
    });
  }

  const totalFee = transfers.reduce((sum, transaction) => sum + (transaction.fee || 0), 0);
  if (expense > 0 && totalFee > expense * 0.05) {
    pushInsight(insights, {
      type: 'warning',
      priority: 57,
      title: 'Fee lumayan besar',
      message: `Biaya admin bulan ini ${formatMoney(totalFee)}. Coba cari jalur transfer yang lebih murah.`
    });
  }

  if (insights.length === 0 && state.transactions.length > 0) {
    pushInsight(insights, {
      type: 'success',
      priority: 10,
      title: 'Keuangan terlihat stabil',
      message: 'Belum ada pola bahaya yang terdeteksi. Pertahankan ritmenya.'
    });
  }

  return insights.sort((a, b) => b.priority - a.priority).slice(0, 3);
}
