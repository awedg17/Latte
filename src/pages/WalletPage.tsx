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
    if (!result.ok) onToast(result.message || 'Akun gagal dihapus.', 'error');
    else onToast('Akun berhasil dihapus.', 'info');
  }

  return (
    <div className="page-grid wallet-grid">
      <section className="panel wallet-summary">
        <p className="eyebrow">Wallet</p>
        <h1>{formatMoney(getTotalBalance(state.accounts), privacy)}</h1>
        <p className="muted-text">Semua akun dan aktivitas uang kamu ada di sini.</p>
        <div className="quick-actions">
          <button className="primary-button" type="button" onClick={() => setAccountModalOpen(true)}>+ Akun</button>
          <button className="secondary-button" type="button" onClick={onAddTransaction}>+ Transaksi</button>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Akun</p>
            <h2>Tempat uang</h2>
          </div>
          <button className="text-button" type="button" onClick={() => setAccountModalOpen(true)}>Tambah</button>
        </div>
        {state.accounts.length === 0 ? (
          <EmptyState icon="▣" title="Belum ada akun" description="Tambah BCA, GoPay, dompet, atau akun lain." />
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
            <p className="eyebrow">Transaksi</p>
            <h2>Riwayat uang</h2>
          </div>
        </div>
        {state.transactions.length === 0 ? (
          <EmptyState icon="≡" title="Belum ada transaksi" description="Catat income, expense, atau transfer dari tombol Add." />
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
                  onToast('Transaksi dihapus.', 'info');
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
