import { useState } from 'react';
import type { Account, Transaction } from '../types/finance';
import { useFinance } from '../store/FinanceContext';
import { formatMoney } from '../utils/currency';
import { getTotalBalance } from '../utils/finance';
import { AccountCard } from '../components/wallet/AccountCard';
import { AccountModal } from '../components/wallet/AccountModal';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { EmptyState } from '../components/common/EmptyState';

interface WalletPageProps {
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  onAddTransaction: () => void;
}

export function WalletPage({ onToast, onAddTransaction }: WalletPageProps) {
  const { state, deleteAccount, deleteTransaction } = useFinance();
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const privacy = state.settings.privacy;

  function openEditAccount(account: Account) {
    setEditingAccount(account);
    setAccountModalOpen(true);
  }

  function closeAccountModal() {
    setAccountModalOpen(false);
    setEditingAccount(null);
  }

  function handleDeleteAccount(accountId: string) {
    const result = deleteAccount(accountId);

    if (!result.ok) {
      onToast(result.message || 'Failed to delete account.', 'error');
      return;
    }

    onToast('Account deleted.', 'info');
  }

  return (
    <div className="page-grid wallet-grid">
      <section className="panel wallet-summary">
        <p className="eyebrow">Wallet</p>
        <h1>{formatMoney(getTotalBalance(state.accounts), privacy)}</h1>
        <p className="muted-text">All your accounts and money activity are here.</p>

        <div className="quick-actions">
          <button className="primary-button" type="button" onClick={() => setAccountModalOpen(true)}>+ Account</button>
          <button className="secondary-button" type="button" onClick={onAddTransaction}>+ Transaction</button>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Accounts</p>
            <h2>Money places</h2>
          </div>

          <button className="text-button" type="button" onClick={() => setAccountModalOpen(true)}>Add</button>
        </div>

        {state.accounts.length === 0 ? (
          <EmptyState icon="▣" title="No accounts yet" description="Add BCA, GoPay, cash, or any other account." />
        ) : (
          <div className="account-list compact-list">
            {state.accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                privacy={privacy}
                onEdit={openEditAccount}
                onDelete={handleDeleteAccount}
              />
            ))}
          </div>
        )}
      </section>

      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Transactions</p>
            <h2>Money history</h2>
          </div>
        </div>

        {state.transactions.length === 0 ? (
          <EmptyState icon="≡" title="No transactions yet" description="Record income, expense, or transfer from the Add button." />
        ) : (
          <div className="transaction-list">
            {state.transactions.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                accounts={state.accounts}
                privacy={privacy}
                onEdit={setEditingTransaction}
                onDelete={(id) => {
                  deleteTransaction(id);
                  onToast('Transaction deleted.', 'info');
                }}
              />
            ))}
          </div>
        )}
      </section>

      <AccountModal open={accountModalOpen} account={editingAccount} onClose={closeAccountModal} onDone={onToast} />

      <TransactionModal
        open={Boolean(editingTransaction)}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onDone={onToast}
      />
    </div>
  );
}