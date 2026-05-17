import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { BudgetPeriod, BudgetStatus } from '../types/finance';
import { useFinance } from '../store/FinanceContext';
import { getAllocatedBudgetTotal, getBudgetRemainingToAllocate, getBudgetStatuses } from '../utils/finance';
import { getPeriodLabel } from '../utils/date';
import { cleanAmountInput, formatInputAmount, formatMoney, parseAmount } from '../utils/currency';
import { BudgetCard } from '../components/budget/BudgetCard';
import { BudgetModal } from '../components/budget/BudgetModal';
import { EmptyState } from '../components/common/EmptyState';

interface BudgetPageProps {
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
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
      onToast(result.message || 'Total budget gagal disimpan.', 'error');
      return;
    }

    onToast(`Total budget ${getPeriodLabel(period)} disimpan.`, 'success');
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
            <h1>Atur total dulu, baru pecah per kategori</h1>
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
                placeholder="Contoh: 3,500,000"
                onChange={(event) => setTotalLimit(cleanAmountInput(event.target.value))}
              />
            </div>
          </label>

          <label className="field-label">
            Rentang waktu
            <div className="period-choice">
              {(['weekly', 'monthly', 'yearly'] as BudgetPeriod[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={period === item ? 'active' : ''}
                  onClick={() => setPeriod(item)}
                >
                  {item === 'weekly' ? 'Mingguan' : item === 'monthly' ? 'Bulanan' : 'Tahunan'}
                </button>
              ))}
            </div>
          </label>

          <button className="primary-button" type="submit">Simpan Total</button>
        </form>

        <div className="budget-plan-summary">
          <div>
            <span>Total budget</span>
            <strong>{state.budgetPlan.limit > 0 ? formatMoney(state.budgetPlan.limit, state.settings.privacy) : 'Belum diset'}</strong>
            <small>{getPeriodLabel(state.budgetPlan.period)}</small>
          </div>
          <div>
            <span>Sudah dialokasikan</span>
            <strong>{formatMoney(allocated, state.settings.privacy)}</strong>
            <small>{allocatedPercent}% dari total</small>
          </div>
          <div>
            <span>Sisa untuk kategori</span>
            <strong>{formatMoney(remaining, state.settings.privacy)}</strong>
            <small>{remaining === 0 && state.budgetPlan.limit > 0 ? 'alokasi penuh' : 'masih bisa dibagi'}</small>
          </div>
        </div>
      </section>

      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Kategori</p>
            <h1>Budget per kategori</h1>
          </div>
          <button className="primary-button" type="button" onClick={openNewBudget}>+ Budget</button>
        </div>
        {budgets.length === 0 ? (
          <EmptyState icon="◎" title="Budget kategori belum diset" description="Set total budget dulu, lalu pecah ke kategori yang mau dikontrol." action={<button className="primary-button" type="button" onClick={openNewBudget}>Set Budget</button>} />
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
                  onToast('Budget dihapus.', 'info');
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
