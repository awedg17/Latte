import { useFinance } from '../store/FinanceContext';
import { getBudgetStatuses, getMonthlyTransactions, getTotalBalance, getTotalExpense, getTotalIncome } from '../utils/finance';
import { formatMoney } from '../utils/currency';
import { runAnalysis } from '../utils/analysis';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { BudgetCard } from '../components/budget/BudgetCard';
import { InsightCard } from '../components/insights/InsightCard';
import { EmptyState } from '../components/common/EmptyState';

interface HomePageProps {
  onAddTransaction: () => void;
}

export function HomePage({ onAddTransaction }: HomePageProps) {
  const { state } = useFinance();
  const privacy = state.settings.privacy;
  const monthlyTransactions = getMonthlyTransactions(state.transactions);
  const income = getTotalIncome(monthlyTransactions);
  const expense = getTotalExpense(monthlyTransactions);
  const balance = getTotalBalance(state.accounts);
  const insights = runAnalysis(state);
  const budgets = getBudgetStatuses(state).slice(0, 2);
  const recentTransactions = state.transactions.slice(0, 4);

  return (
    <div className="page-grid home-grid">
      <section className="hero-card">
        <div className="hero-copy">
          <p>Saldo sekarang</p>
          <h1>{formatMoney(balance, privacy)}</h1>
          <span>{state.accounts.length} akun aktif · {monthlyTransactions.length} transaksi bulan ini</span>
        </div>
        <div className="camel-orb">🐪</div>
      </section>

      <section className="stats-row">
        <article className="stat-card income">
          <span>Pemasukan</span>
          <strong>{formatMoney(income, privacy)}</strong>
        </article>
        <article className="stat-card expense">
          <span>Pengeluaran</span>
          <strong>{formatMoney(expense, privacy)}</strong>
        </article>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Top insight</p>
            <h2>Yang perlu dilihat</h2>
          </div>
        </div>
        {insights.length === 0 ? (
          <EmptyState icon="✦" title="Belum ada insight" description="Tambah transaksi dulu supaya Camel bisa baca pola keuanganmu." />
        ) : (
          <div className="insight-list compact-list">
            {insights.map((insight) => <InsightCard key={insight.id} insight={insight} />)}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Budget</p>
            <h2>Kontrol kategori</h2>
          </div>
        </div>
        {budgets.length === 0 ? (
          <EmptyState icon="◎" title="Belum ada budget" description="Set budget bulanan supaya insight lebih tajam." />
        ) : (
          <div className="budget-list compact-list">
            {budgets.map((budget) => <BudgetCard key={budget.id} budget={budget} privacy={privacy} />)}
          </div>
        )}
      </section>

      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Riwayat cepat</p>
            <h2>Transaksi terakhir</h2>
          </div>
          <button className="secondary-button" type="button" onClick={onAddTransaction}>+ Transaksi</button>
        </div>
        {recentTransactions.length === 0 ? (
          <EmptyState icon="▣" title="Belum ada transaksi" description="Mulai catat transaksi pertama kamu." action={<button className="primary-button" type="button" onClick={onAddTransaction}>Tambah Transaksi</button>} />
        ) : (
          <div className="transaction-list">
            {recentTransactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} accounts={state.accounts} privacy={privacy} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
