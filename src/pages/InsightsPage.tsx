import { useMemo, useState } from 'react';
import { useFinance } from '../store/FinanceContext';
import { runAnalysis } from '../utils/analysis';
import { getMonthlyTransactions, getTotalExpense, getTotalIncome } from '../utils/finance';
import { formatMoney } from '../utils/currency';
import { getCategoryLabel } from '../constants/categories';
import { InsightCard } from '../components/insights/InsightCard';
import { EmptyState } from '../components/common/EmptyState';
import type { Transaction } from '../types/finance';

type TrendMode = 'weekly' | 'monthly';

const LINE_COLORS = ['#ef4444', '#14b8a6', '#f59e0b'];

function shortDayLabel(date: Date) {
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short'
  });
}

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function getTopCategories(transactions: Transaction[]) {
  const map = new Map<string, number>();

  transactions
    .filter((transaction) => transaction.type === 'expense')
    .forEach((transaction) => {
      map.set(transaction.category, (map.get(transaction.category) || 0) + transaction.amount);
    });

  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);
}

function getTrendDates(mode: TrendMode) {
  const today = new Date();

  if (mode === 'weekly') {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      date.setHours(0, 0, 0, 0);
      return date;
    });
  }

  const year = today.getFullYear();
  const month = today.getMonth();
  const totalDays = new Date(year, month + 1, 0).getDate();

  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(year, month, index + 1);
    date.setHours(0, 0, 0, 0);
    return date;
  });
}

function CategoryTrendChart({
  transactions,
  privacy
}: {
  transactions: Transaction[];
  privacy: boolean;
}) {
  const [mode, setMode] = useState<TrendMode>('weekly');

  const monthlyTransactions = getMonthlyTransactions(transactions);
  const topCategories = getTopCategories(monthlyTransactions);
  const dates = getTrendDates(mode);

  const dailyTotals = dates.map((date) => {
    const amount = transactions
      .filter((transaction) => {
        const txDate = new Date(transaction.date);

        return (
          transaction.type === 'expense' &&
          sameDay(txDate, date)
        );
      })
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    return {
      date,
      amount
    };
  });

  const amounts = dailyTotals.map((item) => item.amount);
  const maxValue = Math.max(...amounts, 1);
  const totalPeriodExpense = amounts.reduce((sum, amount) => sum + amount, 0);
  const averageExpense = totalPeriodExpense / Math.max(dailyTotals.length, 1);

  const latest = dailyTotals[dailyTotals.length - 1]?.amount || 0;
  const previous = dailyTotals[dailyTotals.length - 2]?.amount || 0;
  const diff = latest - previous;

  const width = 760;
  const height = 340;
  const paddingLeft = 76;
  const paddingRight = 34;
  const paddingTop = 30;
  const paddingBottom = 46;

  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;

  const getX = (index: number) => {
    if (dailyTotals.length <= 1) return paddingLeft;
    return paddingLeft + (index / (dailyTotals.length - 1)) * plotWidth;
  };

  const getY = (amount: number) => {
    return paddingTop + ((maxValue - amount) / maxValue) * plotHeight;
  };

  const linePoints = dailyTotals
    .map((item, index) => `${getX(index)},${getY(item.amount)}`)
    .join(' ');

  const areaPoints = `
    ${paddingLeft},${height - paddingBottom}
    ${linePoints}
    ${width - paddingRight},${height - paddingBottom}
  `;

  const yTicks = [maxValue, maxValue / 2, 0];

  if (transactions.filter((transaction) => transaction.type === 'expense').length === 0) {
    return (
      <section className="trend-panel">
        <EmptyState
          icon="✦"
          title="Belum ada grafik"
          description="Tambah transaksi expense dulu biar Camel bisa bikin grafik."
        />
      </section>
    );
  }

  return (
    <section className="trend-panel">
      <div className="trend-layout">
        <aside className="trend-top-list">
          <div className="trend-top-title">
            <p className="eyebrow">Top 3</p>
            <h3>Spending</h3>
          </div>

          <div className="trend-category-list">
            {topCategories.length === 0 ? (
              <p className="muted-text">Belum ada kategori expense bulan ini.</p>
            ) : (
              topCategories.map((item, index) => (
                <div className="trend-category-item" key={item.category}>
                  <span
                    className="trend-category-dot"
                    style={{ background: LINE_COLORS[index] }}
                  />

                  <div>
                    <strong>{getCategoryLabel(item.category)}</strong>
                    <p>{formatMoney(item.amount, privacy)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        <div className="trend-chart-card">
          <div className="trend-chart-header">
            <div>
              <p className="eyebrow">Daily expense trend</p>
              <h3>
                {mode === 'weekly'
                  ? 'Pengeluaran 7 hari'
                  : 'Pengeluaran bulan ini'}
              </h3>
            </div>

            <div className="trend-toggle">
              <button
                type="button"
                className={mode === 'weekly' ? 'active' : ''}
                onClick={() => setMode('weekly')}
              >
                Weekly
              </button>

              <button
                type="button"
                className={mode === 'monthly' ? 'active' : ''}
                onClick={() => setMode('monthly')}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="trend-summary-metrics">
            <div>
              <span>Total</span>
              <strong>{formatMoney(totalPeriodExpense, privacy)}</strong>
            </div>

            <div>
              <span>Rata-rata</span>
              <strong>{formatMoney(averageExpense, privacy)}</strong>
            </div>

            <div>
              <span>Hari ini</span>
              <strong>{formatMoney(latest, privacy)}</strong>
            </div>

            <div>
              <span>Vs kemarin</span>
              <strong className={diff > 0 ? 'amount-negative' : diff < 0 ? 'amount-positive' : 'amount-neutral'}>
                {diff > 0 ? '+' : diff < 0 ? '-' : ''}
                {formatMoney(Math.abs(diff), privacy)}
              </strong>
            </div>
          </div>

          <svg
            className="handmade-line-chart"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Daily total expense trend chart"
          >
            {yTicks.map((tick) => {
              const y = getY(tick);

              return (
                <g key={tick}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={width - paddingRight}
                    y2={y}
                    className="trend-grid-line"
                  />

                  <text
                    x={paddingLeft - 12}
                    y={y + 5}
                    textAnchor="end"
                    className="trend-axis-label"
                  >
                    {privacy ? 'Rp •••' : formatMoney(tick, false)}
                  </text>
                </g>
              );
            })}

            <line
              x1={paddingLeft}
              y1={paddingTop}
              x2={paddingLeft}
              y2={height - paddingBottom}
              className="trend-axis-line"
            />

            <line
              x1={paddingLeft}
              y1={height - paddingBottom}
              x2={width - paddingRight}
              y2={height - paddingBottom}
              className="trend-axis-line"
            />

            {dailyTotals.map((item, index) => {
              const shouldShow =
                mode === 'weekly' ||
                index === 0 ||
                index === dailyTotals.length - 1 ||
                (index + 1) % 5 === 0;

              if (!shouldShow) return null;

              return (
                <g key={item.date.toISOString()}>
                  <line
                    x1={getX(index)}
                    y1={height - paddingBottom}
                    x2={getX(index)}
                    y2={height - paddingBottom + 7}
                    className="trend-axis-tick"
                  />

                  <text
                    x={getX(index)}
                    y={height - paddingBottom + 26}
                    textAnchor="middle"
                    className="trend-axis-label"
                  >
                    {mode === 'weekly'
                      ? item.date.toLocaleDateString('id-ID', { weekday: 'short' })
                      : item.date.getDate()}
                  </text>
                </g>
              );
            })}

            <polygon
              points={areaPoints}
              className="trend-area-fill"
            />

            <polyline
              points={linePoints}
              fill="none"
              className="trend-single-line"
            />

            {dailyTotals.map((item, index) => {
              if (item.amount <= 0) return null;

              return (
                <g key={`${item.date.toISOString()}-${item.amount}`}>
                  <circle
                    cx={getX(index)}
                    cy={getY(item.amount)}
                    r={mode === 'weekly' ? 5 : 3.8}
                    className="trend-single-dot"
                  />

                  {mode === 'weekly' && (
                    <text
                      x={getX(index)}
                      y={getY(item.amount) - 12}
                      textAnchor="middle"
                      className="trend-point-value"
                    >
                      {privacy ? '•••' : formatMoney(item.amount, false)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="trend-chart-footer">
            <span>
              Max: {formatMoney(maxValue, privacy)}
            </span>

            <span>
              {mode === 'weekly'
                ? `${shortDayLabel(dates[0])} - ${shortDayLabel(dates[dates.length - 1])}`
                : dates[0].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InsightsPage() {
  const { state } = useFinance();

  const insights = runAnalysis(state);
  const monthlyTransactions = getMonthlyTransactions(state.transactions);

  const income = getTotalIncome(monthlyTransactions);
  const expense = getTotalExpense(monthlyTransactions);
  const saving = income - expense;
  const privacy = state.settings.privacy;

  const transactionCount = monthlyTransactions.length;
  const avgExpense = expense > 0 ? expense / Math.max(new Date().getDate(), 1) : 0;
  const savingRate = income > 0 ? Math.round((saving / income) * 100) : 0;

  return (
    <div className="page-grid insights-grid">
      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Insights</p>
            <h1>Analisis keuangan</h1>
          </div>
        </div>

        <CategoryTrendChart
          transactions={state.transactions}
          privacy={privacy}
        />
      </section>

      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Friendly advice</p>
            <h1>Saran Camel</h1>
          </div>
        </div>

        {state.transactions.length === 0 ? (
          <EmptyState
            icon="✦"
            title="Belum ada saran"
            description="Tambah transaksi dulu biar Camel bisa baca pola."
          />
        ) : (
          <div className="insight-list">
            {insights.length === 0 ? (
              <InsightCard
                insight={{
                  id: 'healthy',
                  type: 'success',
                  title: 'Keuangan kelihatan aman',
                  message: 'Belum ada red flag besar bulan ini. Pertahankan pola ini.',
                  priority: 1
                }}
              />
            ) : (
              insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))
            )}
          </div>
        )}
      </section>

      <section className="panel summary-panel wide-panel">
        <p className="eyebrow">Statistik bulan ini</p>

        <div className="summary-grid insight-stat-grid">
          <div>
            <span>Pemasukan</span>
            <strong className="amount-positive">
              {formatMoney(income, privacy)}
            </strong>
          </div>

          <div>
            <span>Pengeluaran</span>
            <strong className="amount-negative">
              {formatMoney(expense, privacy)}
            </strong>
          </div>

          <div>
            <span>Sisa cashflow</span>
            <strong className={saving >= 0 ? 'amount-positive' : 'amount-negative'}>
              {formatMoney(saving, privacy)}
            </strong>
          </div>

          <div>
            <span>Saving rate</span>
            <strong className={savingRate >= 20 ? 'amount-positive' : savingRate >= 10 ? 'amount-neutral' : 'amount-negative'}>
              {savingRate}%
            </strong>
          </div>

          <div>
            <span>Transaksi</span>
            <strong>{transactionCount}</strong>
          </div>

          <div>
            <span>Rata-rata expense / hari</span>
            <strong>{formatMoney(avgExpense, privacy)}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}