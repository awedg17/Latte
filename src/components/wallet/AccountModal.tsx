import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Account } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import { cleanAmountInput, formatInputAmount, parseAmount } from '../../utils/currency';
import { Modal } from '../common/Modal';

interface AccountModalProps {
  open: boolean;
  account?: Account | null;
  onClose: () => void;
  onDone: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function AccountModal({ open, account, onClose, onDone }: AccountModalProps) {
  const { addAccount, updateAccount } = useFinance();

  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');

  const isEdit = Boolean(account);

  useEffect(() => {
    if (!open) return;

    setName(account?.name || '');
    setBalance(account ? String(account.balance) : '');
  }, [open, account]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = name.trim();
    const parsedBalance = parseAmount(balance);

    if (!cleanName) {
      onDone('Account name is required.', 'error');
      return;
    }

    if (!Number.isFinite(parsedBalance)) {
      onDone('Account balance is not valid yet.', 'error');
      return;
    }

    if (account) {
      const result = updateAccount(account.id, cleanName, parsedBalance);

      if (!result.ok) {
        onDone(result.message || 'Failed to update account.', 'error');
        return;
      }

      onDone('Account updated successfully.', 'success');
      onClose();
      return;
    }

    addAccount(cleanName, parsedBalance);
    onDone('Account created successfully.', 'success');
    onClose();
  }

  return (
    <Modal open={open} title={isEdit ? 'Edit Account' : 'Add Account'} onClose={onClose}>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label className="field-label">
          Account name
          <input
            value={name}
            placeholder="Example: BCA, GoPay, Cash"
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label className="field-label">
          Current balance
          <div className="amount-display small-amount-display">
            <span>Rp</span>
            <input
              value={formatInputAmount(balance)}
              inputMode="decimal"
              placeholder="0"
              onChange={(event) => setBalance(cleanAmountInput(event.target.value))}
            />
          </div>
        </label>

        <button className="primary-button full" type="submit">
          {isEdit ? 'Save Changes' : 'Save Account'}
        </button>
      </form>
    </Modal>
  );
}