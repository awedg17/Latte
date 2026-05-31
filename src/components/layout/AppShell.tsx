import type { ReactNode } from 'react';
import type { PageId } from '../../types/finance';
import { Header } from './Header';
import { Navigation } from './Navigation';

interface AppShellProps {
  page: PageId;
  children: ReactNode;
  onChangePage: (page: PageId) => void;
  onAddTransaction: () => void;
}

export function AppShell({ page, children, onChangePage, onAddTransaction }: AppShellProps) {
  return (
    <div className="app-shell">
      <Navigation page={page} onChange={onChangePage} />

      <div className="content-shell">
        <Header onAddTransaction={onAddTransaction} />
        <main className="main-content">{children}</main>
      </div>

      <button
        className="floating-action"
        type="button"
        onClick={onAddTransaction}
        aria-label="Add transaction"
      >
        +
      </button>
    </div>
  );
}