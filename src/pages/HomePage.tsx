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
  const logoSrc = `${import.meta.env.BASE_URL}latte-logo.png`;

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
          <p>BALANCE</p>
          <h1>{formatMoney(balance, privacy)}</h1>
          <span>{state.accounts.length} account · {monthlyTransactions.length} transaction this month</span>
        </div>

        <div
          className="latte-orb"
          aria-label="Latte logo"
          style={{
            width: 88,
            height: 88,
            minWidth: 88,
            maxWidth: 88,
            minHeight: 88,
            maxHeight: 88,
            overflow: 'hidden',
            padding: 0,
            display: 'grid',
            placeItems: 'center'
          }}
        >
          <img
            src={logoSrc}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              maxWidth: '100%',
              maxHeight: '100%',
              display: 'block',
              objectFit: 'cover',
              borderRadius: 'inherit'
            }}
          />
        </div>
      </section>

      <section className="stats-row">
        <article className="stat-card income">
          <span>Income</span>
          <strong>{formatMoney(income, privacy)}</strong>
        </article>

        <article className="stat-card expense">
          <span>Expense</span>
          <strong>{formatMoney(expense, privacy)}</strong>
        </article>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Top insight</p>
          </div>
        </div>

        {insights.length === 0 ? (
          <EmptyState icon="✦" title="No insights yet" description="Add transactions first so Latte can read your money patterns." />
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
            <h2>Category control</h2>
          </div>
        </div>

        {budgets.length === 0 ? (
          <EmptyState icon="◎" title="No budget yet" description="Set a monthly budget to make your insights sharper." />
        ) : (
          <div className="budget-list compact-list">
            {budgets.map((budget) => <BudgetCard key={budget.id} budget={budget} privacy={privacy} />)}
          </div>
        )}
      </section>

      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Quick history</p>
            <h2>Recent transactions</h2>
          </div>

          <button className="secondary-button" type="button" onClick={onAddTransaction}>+ Transaction</button>
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            icon="▣"
            title="No transactions yet"
            description="Start by recording your first transaction."
            action={<button className="primary-button" type="button" onClick={onAddTransaction}>Add Transaction</button>}
          />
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