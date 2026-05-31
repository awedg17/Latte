import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { Transaction, TransactionType } from '../../types/finance';
import { EXPENSE_CATEGORY_GROUPS, EXPENSE_CATEGORIES, getCategoryLabel, INCOME_CATEGORIES } from '../../constants/categories';
import { useFinance } from '../../store/FinanceContext';
import { inputValueFromDate, todayInputValue } from '../../utils/date';
import { appendKeyToAmount, cleanAmountInput, formatInputAmount, parseAmount } from '../../utils/currency';
import { Modal } from '../common/Modal';
import { CategoryPicker } from '../categories/CategoryPicker';
import { Keypad } from './Keypad';

interface TransactionModalProps {
  open: boolean;
  transaction?: Transaction | null;
  onClose: () => void;
  onDone: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function TransactionModal({ open, transaction, onClose, onDone }: TransactionModalProps) {
  const { state, addTransaction, updateTransaction } = useFinance();
  const [type, setType] = useState<TransactionType>('expense');
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [accountId, setAccountId] = useState('');
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [feeRaw, setFeeRaw] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayInputValue());

  const categories = useMemo(() => (type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES), [type]);
  const isEdit = Boolean(transaction);

  useEffect(() => {
    if (!open) return;

    const firstAccount = state.accounts[0]?.id || '';

    if (transaction) {
      setType(transaction.type);
      setAmountRaw(String(transaction.amount));
      setFeeRaw(transaction.fee ? String(transaction.fee) : '');
      setNote(transaction.note || '');
      setDate(inputValueFromDate(transaction.date));
      setCategory(transaction.category);
      setAccountId(transaction.accountId || firstAccount);
      setFromAccountId(transaction.fromAccountId || firstAccount);
      setToAccountId(transaction.toAccountId || state.accounts.find((account) => account.id !== firstAccount)?.id || firstAccount);
      return;
    }

    setAmountRaw('');
    setFeeRaw('');
    setNote('');
    setDate(todayInputValue());
    setType('expense');
    setCategory(EXPENSE_CATEGORIES[0].id);
    setAccountId(firstAccount);
    setFromAccountId(firstAccount);
    setToAccountId(state.accounts[1]?.id || firstAccount);
  }, [open, transaction, state.accounts]);

  useEffect(() => {
    if (!open || transaction) return;
    if (type === 'income') setCategory(INCOME_CATEGORIES[0].id);
    if (type === 'expense') setCategory(EXPENSE_CATEGORIES[0].id);
  }, [type, open, transaction]);

  function handleKeypad(key: string) {
    setAmountRaw((previous) => appendKeyToAmount(previous, key));
  }

  function handleAmountChange(value: string) {
    setAmountRaw(cleanAmountInput(value));
  }

  function handleFeeChange(value: string) {
    setFeeRaw(cleanAmountInput(value));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = parseAmount(amountRaw);
    const fee = parseAmount(feeRaw);

    if (!Number.isFinite(amount) || amount <= 0) {
      onDone('Amount is not valid yet.', 'error');
      return;
    }

    if (!date) {
      onDone('Date is required.', 'error');
      return;
    }

    const input = {
      type,
      amount,
      category: type === 'transfer' ? 'Transfer' : category,
      date: new Date(date).toISOString(),
      note: note.trim() || undefined,
      accountId: type === 'transfer' ? undefined : accountId,
      fromAccountId: type === 'transfer' ? fromAccountId : undefined,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      fee: type === 'transfer' && Number.isFinite(fee) && fee > 0 ? fee : undefined
    };

    const result = transaction ? updateTransaction(transaction.id, input) : addTransaction(input);

    if (!result.ok) {
      onDone(result.message || 'Transaction failed.', 'error');
      return;
    }

    onDone(transaction ? 'Transaction updated successfully.' : 'Transaction saved successfully.', 'success');
    onClose();
  }

  return (
    <Modal open={open} title={isEdit ? 'Edit Transaction' : 'Add Transaction'} onClose={onClose}>
      {state.accounts.length === 0 ? (
        <div className="modal-warning">
          Add an account in Wallet before recording a transaction.
        </div>
      ) : (
        <form className="stack-form" onSubmit={handleSubmit}>
          <div className="segmented-control">
            {(['expense', 'income', 'transfer'] as TransactionType[]).map((item) => (
              <button key={item} type="button" className={type === item ? 'active' : ''} onClick={() => setType(item)}>
                {item === 'expense' ? 'Expense' : item === 'income' ? 'Income' : 'Transfer'}
              </button>
            ))}
          </div>

          <label className="field-label">
            Amount
            <div className="amount-display">
              <span>Rp</span>
              <input
                value={formatInputAmount(amountRaw)}
                placeholder="0"
                inputMode="decimal"
                onChange={(event) => handleAmountChange(event.target.value)}
              />
            </div>
          </label>

          {type !== 'transfer' ? (
            <>
              <div className="field-label">
                Category
                {type === 'income' ? (
                  <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    {categories.map((item) => (
                      <option key={item.id} value={item.id}>{item.label}</option>
                    ))}
                  </select>
                ) : (
                  <button className="category-select-button" type="button" onClick={() => setCategoryPickerOpen(true)}>
                    <span>{getCategoryLabel(category)}</span>
                    <strong>Choose</strong>
                  </button>
                )}
              </div>

              <label className="field-label">
                Account
                <select value={accountId} onChange={(event) => setAccountId(event.target.value)}>
                  {state.accounts.map((account) => (
                    <option key={account.id} value={account.id}>{account.name}</option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <>
              <label className="field-label">
                From account
                <select value={fromAccountId} onChange={(event) => setFromAccountId(event.target.value)}>
                  {state.accounts.map((account) => (
                    <option key={account.id} value={account.id}>{account.name}</option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                To account
                <select value={toAccountId} onChange={(event) => setToAccountId(event.target.value)}>
                  {state.accounts.map((account) => (
                    <option key={account.id} value={account.id}>{account.name}</option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                Transfer fee
                <input
                  value={formatInputAmount(feeRaw)}
                  inputMode="decimal"
                  placeholder="0"
                  onChange={(event) => handleFeeChange(event.target.value)}
                />
              </label>
            </>
          )}

          <label className="field-label">
            Note
            <input value={note} placeholder="Example: lunch" onChange={(event) => setNote(event.target.value)} />
          </label>

          <label className="field-label">
            Date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>

          <Keypad onPress={handleKeypad} />

          <button className="primary-button full" type="submit">{isEdit ? 'Save Changes' : 'Save Transaction'}</button>
        </form>
      )}

      <CategoryPicker
        open={categoryPickerOpen}
        title="Choose transaction category"
        groups={EXPENSE_CATEGORY_GROUPS}
        selected={category}
        onSelect={setCategory}
        onClose={() => setCategoryPickerOpen(false)}
      />
    </Modal>
  );
}