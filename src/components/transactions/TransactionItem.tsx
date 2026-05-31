import type { Account, Transaction } from '../../types/finance';
import { getCategoryIcon, getCategoryLabel } from '../../constants/categories';
import { formatShortDate } from '../../utils/date';
import { formatMoney } from '../../utils/currency';
import { isAdjustmentTransaction } from '../../utils/finance';

interface TransactionItemProps {
  transaction: Transaction;
  accounts: Account[];
  privacy: boolean;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
}

function getAdjustmentNote(note?: string) {
  if (!note) return undefined;
  if (note === 'Penyesuaian saldo akun bertambah') return 'Balance increased';
  if (note === 'Penyesuaian saldo akun berkurang') return 'Balance decreased';
  return note;
}

export function TransactionItem({ transaction, accounts, privacy, onEdit, onDelete }: TransactionItemProps) {
  const account = accounts.find((item) => item.id === transaction.accountId);
  const fromAccount = accounts.find((item) => item.id === transaction.fromAccountId);
  const toAccount = accounts.find((item) => item.id === transaction.toAccountId);

  const isAdjustment = isAdjustmentTransaction(transaction);

  const amountClass = isAdjustment
    ? 'amount-neutral'
    : transaction.type === 'income'
      ? 'amount-positive'
      : transaction.type === 'expense'
        ? 'amount-negative'
        : 'amount-neutral';

  const sign =
    transaction.type === 'income'
      ? '+'
      : transaction.type === 'expense'
        ? '-'
        : '';

  const title = isAdjustment
    ? 'Balance Adjustment'
    : getCategoryLabel(transaction.category);

  const icon = isAdjustment
    ? '±'
    : getCategoryIcon(transaction.category);

  const subtitle = isAdjustment
    ? `${account?.name || 'Missing account'} · ${formatShortDate(transaction.date)}`
    : transaction.type === 'transfer'
      ? `${fromAccount?.name || '?'} → ${toAccount?.name || '?'}${transaction.fee ? ` · fee ${formatMoney(transaction.fee, privacy)}` : ''}`
      : `${account?.name || 'Missing account'} · ${formatShortDate(transaction.date)}`;

  const note = getAdjustmentNote(transaction.note);

  return (
    <article className="transaction-item">
      <div className="transaction-icon category-mark">{icon}</div>

      <div className="transaction-body">
        <div className="transaction-title-row">
          <h4>{title}</h4>

          <span className={amountClass}>
            {sign}
            {formatMoney(transaction.amount, privacy)}
          </span>
        </div>

        <p>{subtitle}</p>

        {note ? (
          <p className="transaction-note">“{note}”</p>
        ) : null}
      </div>

      <div className="item-actions">
        {onEdit && !isAdjustment ? (
          <button className="icon-button" type="button" onClick={() => onEdit(transaction)} aria-label="Edit transaction">
            ✎
          </button>
        ) : null}

        {onDelete ? (
          <button className="icon-button transaction-delete" type="button" onClick={() => onDelete(transaction.id)} aria-label="Delete transaction">
            ×
          </button>
        ) : null}
      </div>
    </article>
  );
}