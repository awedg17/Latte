import { useEffect, useState } from 'react';
import type { PageId } from './types/finance';
import { AuthProvider, useAuth } from './store/AuthContext';
import { FinanceProvider } from './store/FinanceContext';
import { AppShell } from './components/layout/AppShell';
import { TransactionModal } from './components/transactions/TransactionModal';
import { Toast } from './components/common/Toast';
import { HomePage } from './pages/HomePage';
import { WalletPage } from './pages/WalletPage';
import { BudgetPage } from './pages/BudgetPage';
import { InsightsPage } from './pages/InsightsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthPage } from './pages/AuthPage';

function LatteApp() {
  const [page, setPage] = useState<PageId>('home');
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' }>({
    message: '',
    type: 'success'
  });

  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    setToast({ message, type });
  }

  useEffect(() => {
    if (!toast.message) return;

    const timer = window.setTimeout(() => setToast({ message: '', type: 'success' }), 2600);

    return () => window.clearTimeout(timer);
  }, [toast.message]);

  return (
    <>
      <AppShell page={page} onChangePage={setPage} onAddTransaction={() => setTransactionOpen(true)}>
        {page === 'home' ? <HomePage onAddTransaction={() => setTransactionOpen(true)} /> : null}
        {page === 'wallet' ? <WalletPage onToast={showToast} onAddTransaction={() => setTransactionOpen(true)} /> : null}
        {page === 'budget' ? <BudgetPage onToast={showToast} /> : null}
        {page === 'insights' ? <InsightsPage /> : null}
        {page === 'settings' ? <SettingsPage onToast={showToast} /> : null}
      </AppShell>

      <TransactionModal open={transactionOpen} onClose={() => setTransactionOpen(false)} onDone={showToast} />
      <Toast message={toast.message} type={toast.type} />
    </>
  );
}

function AppGate() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-heading">
            <p className="eyebrow">Latte</p>
            <h2>Preparing your space...</h2>
          </div>
        </section>
      </main>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  return (
    <FinanceProvider>
      <LatteApp />
    </FinanceProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}