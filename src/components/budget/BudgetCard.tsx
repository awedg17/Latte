import type { BudgetStatus } from '../../types/finance';
import { getCategoryIcon, getCategoryLabel } from '../../constants/categories';
import { getPeriodLabel } from '../../utils/date';
import { formatMoney } from '../../utils/currency';

interface BudgetCardProps {
  budget: BudgetStatus;
  privacy: boolean;
  onEdit?: (budget: BudgetStatus) => void;
  onDelete?: (id: string) => void;
}

export function BudgetCard({ budget, privacy, onEdit, onDelete }: BudgetCardProps) {
  const statusClass = budget.percent >= 100 ? 'danger' : budget.percent >= 80 ? 'warning' : 'safe';

  return (
    <article className={`budget-card ${statusClass}`}>
      <div className="budget-topline">
        <div className="budget-title-wrap">
          <span className="category-mark">{getCategoryIcon(budget.category)}</span>
          <div>
            <h3>{getCategoryLabel(budget.category)}</h3>
            <p>{formatMoney(budget.spent, privacy)} of {formatMoney(budget.limit, privacy)} · {getPeriodLabel(budget.period)}</p>
          </div>
        </div>
        <div className="budget-percent">{budget.percent}%</div>
      </div>
      <div className="progress-track">
        <div className="progress-bar" style={{ width: `${Math.min(budget.percent, 100)}%` }} />
      </div>
      <div className="budget-footer">
        <span>Remaining: {formatMoney(Math.max(budget.remaining, 0), privacy)}</span>
        <div className="inline-actions">
          {onEdit ? <button className="text-button" type="button" onClick={() => onEdit(budget)}>Edit</button> : null}
          {onDelete ? <button className="text-button danger-text" type="button" onClick={() => onDelete(budget.id)}>Delete</button> : null}
        </div>
      </div>
    </article>
  );
}