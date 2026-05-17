import type { Account, Transaction } from '../../types/finance';
import { getCategoryIcon, getCategoryLabel } from '../../constants/categories';
import { formatShortDate } from '../../utils/date';
import { formatMoney } from '../../utils/currency';

interface TransactionItemProps {
  transaction: Transaction;
  accounts: Account[];
  privacy: boolean;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
}

export function TransactionItem({ transaction, accounts, privacy, onEdit, onDelete }: TransactionItemProps) {
  const account = accounts.find((item) => item.id === transaction.accountId);
  const fromAccount = accounts.find((item) => item.id === transaction.fromAccountId);
  const toAccount = accounts.find((item) => item.id === transaction.toAccountId);

  const amountClass =
    transaction.type === 'income'
      ? 'amount-positive'
      : transaction.type === 'expense'
        ? 'amount-negative'
        : 'amount-neutral';

  const sign = transaction.type === 'income' ? '+' : transaction.type === 'expense' ? '-' : '';
  const subtitle =
    transaction.type === 'transfer'
      ? `${fromAccount?.name || '?'} → ${toAccount?.name || '?'}${transaction.fee ? ` · fee ${formatMoney(transaction.fee, privacy)}` : ''}`
      : `${account?.name || 'Akun hilang'} · ${formatShortDate(transaction.date)}`;

  return (
    <article className="transaction-item">
      <div className="transaction-icon category-mark">{getCategoryIcon(transaction.category)}</div>
      <div className="transaction-body">
        <div className="transaction-title-row">
          <h4>{getCategoryLabel(transaction.category)}</h4>
          <span className={amountClass}>{sign}{formatMoney(transaction.amount, privacy)}</span>
        </div>
        <p>{subtitle}</p>
        {transaction.note ? <p className="transaction-note">“{transaction.note}”</p> : null}
      </div>
      <div className="item-actions">
        {onEdit ? (
          <button className="icon-button" type="button" onClick={() => onEdit(transaction)} aria-label="Edit transaksi">
            ✎
          </button>
        ) : null}
        {onDelete ? (
          <button className="icon-button transaction-delete" type="button" onClick={() => onDelete(transaction.id)} aria-label="Hapus transaksi">
            ×
          </button>
        ) : null}
      </div>
    </article>
  );
}
