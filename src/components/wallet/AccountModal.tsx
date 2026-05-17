import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Account } from '../../types/finance';
import { Modal } from '../common/Modal';
import { useFinance } from '../../store/FinanceContext';
import { cleanAmountInput, formatInputAmount, parseAmount } from '../../utils/currency';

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

  useEffect(() => {
    if (!open) return;
    setName(account?.name || '');
    setBalance(account ? String(account.balance) : '');
  }, [open, account]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const parsedBalance = balance ? parseAmount(balance) : 0;

    if (!cleanName) {
      onDone('Nama akun wajib diisi.', 'error');
      return;
    }

    if (!Number.isFinite(parsedBalance)) {
      onDone('Saldo awal belum valid.', 'error');
      return;
    }

    if (account) {
      const result = updateAccount(account.id, cleanName, parsedBalance);
      if (!result.ok) {
        onDone(result.message || 'Akun gagal diedit.', 'error');
        return;
      }
      onDone('Akun berhasil diedit.', 'success');
    } else {
      addAccount(cleanName, parsedBalance);
      onDone('Akun berhasil dibuat.', 'success');
    }

    setName('');
    setBalance('');
    onClose();
  }

  return (
    <Modal open={open} title={account ? 'Edit Akun' : 'Tambah Akun'} onClose={onClose}>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label className="field-label">
          Nama akun
          <input value={name} placeholder="BCA, GoPay, Dompet" onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field-label">
          Saldo
          <input
            value={formatInputAmount(balance)}
            inputMode="decimal"
            placeholder="Contoh: 1,500,000"
            onChange={(event) => setBalance(cleanAmountInput(event.target.value))}
          />
        </label>
        <button className="primary-button full" type="submit">{account ? 'Simpan Perubahan' : 'Simpan Akun'}</button>
      </form>
    </Modal>
  );
}
