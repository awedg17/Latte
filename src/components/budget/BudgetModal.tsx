import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { BudgetStatus } from '../../types/finance';
import { EXPENSE_CATEGORY_GROUPS, EXPENSE_CATEGORIES, getCategoryLabel } from '../../constants/categories';
import { useFinance } from '../../store/FinanceContext';
import { appendKeyToAmount, cleanAmountInput, formatInputAmount, formatMoney, parseAmount } from '../../utils/currency';
import { Modal } from '../common/Modal';
import { CategoryPicker } from '../categories/CategoryPicker';
import { Keypad } from '../transactions/Keypad';

interface BudgetModalProps {
  open: boolean;
  budget?: BudgetStatus | null;
  onClose: () => void;
  onDone: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function BudgetModal({ open, budget, onClose, onDone }: BudgetModalProps) {
  const { state, upsertBudget, updateBudget } = useFinance();
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (!open) return;
    setCategory(budget?.category || EXPENSE_CATEGORIES[0].id);
    setLimit(budget ? String(budget.limit) : '');
  }, [open, budget]);

  const existing = state.budgets.find((item) => item.category === category);
  const ignoredBudgetId = budget?.id || existing?.id;
  const allocatedWithoutCurrent = state.budgets
    .filter((item) => item.id !== ignoredBudgetId)
    .reduce((sum, item) => sum + item.limit, 0);
  const remainingBeforeThis = Math.max(state.budgetPlan.limit - allocatedWithoutCurrent, 0);
  const parsedLimit = parseAmount(limit);
  const previewOver = Number.isFinite(parsedLimit) ? Math.max(allocatedWithoutCurrent + parsedLimit - state.budgetPlan.limit, 0) : 0;

  function handleKeypad(key: string) {
    setLimit((previous) => appendKeyToAmount(previous, key));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = parseAmount(limit);

    if (!Number.isFinite(parsed) || parsed <= 0) {
      onDone('Budget limit is not valid yet.', 'error');
      return;
    }

    const result = budget ? updateBudget(budget.id, category, parsed) : upsertBudget(category, parsed);

    if (!result.ok) {
      onDone(result.message || 'Budget failed to save.', 'error');
      return;
    }

    setLimit('');
    onDone(budget ? 'Budget updated successfully.' : 'Budget saved successfully.', 'success');
    onClose();
  }

  return (
    <Modal open={open} title={budget ? 'Edit Category Budget' : 'Set Category Budget'} onClose={onClose}>
      <form className="stack-form" onSubmit={handleSubmit}>
        <div className="budget-limit-hint">
          <span>Available allocation left</span>
          <strong>{formatMoney(remainingBeforeThis, state.settings.privacy)}</strong>
        </div>

        <div className="field-label">
          Category
          <button className="category-select-button" type="button" onClick={() => setPickerOpen(true)}>
            <span>{getCategoryLabel(category)}</span>
            <strong>Choose</strong>
          </button>
        </div>

        <label className="field-label">
          Category limit
          <div className="amount-display small-amount-display">
            <span>Rp</span>
            <input
              value={formatInputAmount(limit)}
              inputMode="decimal"
              placeholder="Example: 750,000"
              onChange={(event) => setLimit(cleanAmountInput(event.target.value))}
            />
          </div>
        </label>

        {previewOver > 0 ? (
          <div className="inline-error">
            This exceeds your total budget by {formatMoney(previewOver)}.
          </div>
        ) : null}

        <Keypad onPress={handleKeypad} />

        <button className="primary-button full" type="submit">{budget ? 'Save Changes' : 'Save Budget'}</button>
      </form>

      <CategoryPicker
        open={pickerOpen}
        title="Choose budget category"
        groups={EXPENSE_CATEGORY_GROUPS}
        selected={category}
        onSelect={setCategory}
        onClose={() => setPickerOpen(false)}
      />
    </Modal>
  );
}