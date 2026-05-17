import { ChangeEvent } from 'react';
import { useFinance } from '../store/FinanceContext';
import { clearState, exportState } from '../utils/storage';
import type { AppState } from '../types/finance';

interface SettingsPageProps {
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function SettingsPage({ onToast }: SettingsPageProps) {
  const { state, updateSettings, importData, resetData } = useFinance();

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));

        const migratedState: AppState = {
          accounts: parsed.accounts || [],
          transactions: parsed.transactions || [],
          budgets: parsed.budgets || [],
          budgetPlan: parsed.budgetPlan || {
            limit: 0,
            period: 'monthly'
          },
          settings: {
            theme: parsed.settings?.theme || 'light',
            privacy: parsed.settings?.privacy ?? false,
            language: parsed.settings?.language || 'id'
          }
        };

        importData(migratedState);
        onToast('Backup berhasil di-import.', 'success');
      } catch {
        onToast('File backup tidak valid.', 'error');
      }

      event.target.value = '';
    };

    reader.readAsText(file);
  }

  function handleReset() {
    const confirmed = window.confirm('Reset semua data Camel? Aksi ini tidak bisa dibatalkan.');
    if (!confirmed) return;
    clearState();
    resetData();
    onToast('Data berhasil direset.', 'info');
  }

  return (
    <div className="page-grid">
      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Settings</p>
            <h1>Kontrol aplikasi</h1>
          </div>
        </div>

        <div className="settings-list">
          <label className="settings-row">
            <div>
              <strong>Theme</strong>
              <span>Light atau dark mode.</span>
            </div>
            <select value={state.settings.theme} onChange={(event) => updateSettings({ theme: event.target.value as 'light' | 'dark' })}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>

          <label className="settings-row">
            <div>
              <strong>Privacy mode</strong>
              <span>Sembunyikan nominal uang.</span>
            </div>
            <input type="checkbox" checked={state.settings.privacy} onChange={(event) => updateSettings({ privacy: event.target.checked })} />
          </label>

          <div className="settings-row">
            <div>
              <strong>Backup data</strong>
              <span>Export file JSON untuk pindah device/manual sync.</span>
            </div>
            <button className="secondary-button" type="button" onClick={() => exportState(state)}>Export</button>
          </div>

          <label className="settings-row import-row">
            <div>
              <strong>Restore data</strong>
              <span>Import backup JSON dari device lain.</span>
            </div>
            <input type="file" accept="application/json" onChange={handleImport} />
          </label>

          <div className="settings-row danger-zone">
            <div>
              <strong>Reset data</strong>
              <span>Hapus semua akun, transaksi, dan budget.</span>
            </div>
            <button className="danger-button" type="button" onClick={handleReset}>Reset</button>
          </div>
        </div>
      </section>
    </div>
  );
}
