import type { Account } from '../../types/finance';
import { formatMoney } from '../../utils/currency';

interface AccountCardProps {
  account: Account;
  privacy: boolean;
  onEdit: (account: Account) => void;
  onDelete: (id: string) => void;
}

export function AccountCard({ account, privacy, onEdit, onDelete }: AccountCardProps) {
  return (
    <article className="account-card">
      <div className="account-icon">▣</div>

      <div>
        <h3>{account.name}</h3>
        <p>{formatMoney(account.balance, privacy)}</p>
      </div>

      <div className="item-actions">
        <button
          className="icon-button"
          type="button"
          onClick={() => onEdit(account)}
          aria-label="Edit account"
        >
          ✎
        </button>

        <button
          className="icon-button"
          type="button"
          onClick={() => onDelete(account.id)}
          aria-label="Delete account"
        >
          ×
        </button>
      </div>
    </article>
  );
}