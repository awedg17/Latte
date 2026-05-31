import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { BudgetPeriod, BudgetStatus } from '../types/finance';
import { useFinance } from '../store/FinanceContext';
import { getAllocatedBudgetTotal, getBudgetRemainingToAllocate, getBudgetStatuses } from '../utils/finance';
import { cleanAmountInput, formatInputAmount, formatMoney, parseAmount } from '../utils/currency';
import { BudgetCard } from '../components/budget/BudgetCard';
import { BudgetModal } from '../components/budget/BudgetModal';
import { EmptyState } from '../components/common/EmptyState';

interface BudgetPageProps {
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

function getEnglishPeriodLabel(period: BudgetPeriod) {
  if (period === 'weekly') return 'weekly';
  if (period === 'yearly') return 'yearly';
  return 'monthly';
}

function getEnglishPeriodButtonLabel(period: BudgetPeriod) {
  if (period === 'weekly') return 'Weekly';
  if (period === 'yearly') return 'Yearly';
  return 'Monthly';
}

export function BudgetPage({ onToast }: BudgetPageProps) {
  const { state, deleteBudget, setBudgetPlan } = useFinance();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetStatus | null>(null);
  const [totalLimit, setTotalLimit] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>(state.budgetPlan.period);

  const budgets = getBudgetStatuses(state);
  const allocated = getAllocatedBudgetTotal(state);
  const remaining = getBudgetRemainingToAllocate(state);
  const allocatedPercent = state.budgetPlan.limit > 0 ? Math.round((allocated / state.budgetPlan.limit) * 100) : 0;

  useEffect(() => {
    setTotalLimit(state.budgetPlan.limit > 0 ? String(state.budgetPlan.limit) : '');
    setPeriod(state.budgetPlan.period);
  }, [state.budgetPlan.limit, state.budgetPlan.period]);

  function handlePlanSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = parseAmount(totalLimit);
    const result = setBudgetPlan(parsed, period);

    if (!result.ok) {
      onToast(result.message || 'Failed to save total budget.', 'error');
      return;
    }

    onToast(`Total ${getEnglishPeriodLabel(period)} budget saved.`, 'success');
  }

  function openNewBudget() {
    setEditingBudget(null);
    setModalOpen(true);
  }

  function openEditBudget(budget: BudgetStatus) {
    setEditingBudget(budget);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingBudget(null);
  }

  return (
    <div className="page-grid">
      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Budget</p>
            <h1>Set your total first, then split it by category</h1>
          </div>
        </div>

        <form className="budget-plan-form" onSubmit={handlePlanSubmit}>
          <label className="field-label">
            Total budget
            <div className="amount-display small-amount-display">
              <span>Rp</span>
              <input
                value={formatInputAmount(totalLimit)}
                inputMode="decimal"
                placeholder="Example: 3,500,000"
                onChange={(event) => setTotalLimit(cleanAmountInput(event.target.value))}
              />
            </div>
          </label>

          <label className="field-label">
            Time range
            <div className="period-choice">
              {(['weekly', 'monthly', 'yearly'] as BudgetPeriod[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={period === item ? 'active' : ''}
                  onClick={() => setPeriod(item)}
                >
                  {getEnglishPeriodButtonLabel(item)}
                </button>
              ))}
            </div>
          </label>

          <button className="primary-button" type="submit">Save Total</button>
        </form>

        <div className="budget-plan-summary">
          <div>
            <span>Total budget</span>
            <strong>{state.budgetPlan.limit > 0 ? formatMoney(state.budgetPlan.limit, state.settings.privacy) : 'Not set yet'}</strong>
            <small>{getEnglishPeriodLabel(state.budgetPlan.period)}</small>
          </div>

          <div>
            <span>Allocated</span>
            <strong>{formatMoney(allocated, state.settings.privacy)}</strong>
            <small>{allocatedPercent}% of total</small>
          </div>

          <div>
            <span>Remaining for categories</span>
            <strong>{formatMoney(remaining, state.settings.privacy)}</strong>
            <small>{remaining === 0 && state.budgetPlan.limit > 0 ? 'fully allocated' : 'still available'}</small>
          </div>
        </div>
      </section>

      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Categories</p>
            <h1>Budget by category</h1>
          </div>

          <button className="primary-button" type="button" onClick={openNewBudget}>+ Budget</button>
        </div>

        {budgets.length === 0 ? (
          <EmptyState
            icon="◎"
            title="No category budget yet"
            description="Set your total budget first, then split it into categories you want to control."
            action={<button className="primary-button" type="button" onClick={openNewBudget}>Set Budget</button>}
          />
        ) : (
          <div className="budget-list">
            {budgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                privacy={state.settings.privacy}
                onEdit={openEditBudget}
                onDelete={(id) => {
                  deleteBudget(id);
                  onToast('Budget deleted.', 'info');
                }}
              />
            ))}
          </div>
        )}
      </section>

      <BudgetModal open={modalOpen} budget={editingBudget} onClose={closeModal} onDone={onToast} />
    </div>
  );
}