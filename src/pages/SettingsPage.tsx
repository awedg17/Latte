import { ChangeEvent, useRef, useState } from 'react';
import { useFinance } from '../store/FinanceContext';
import { clearState, exportState } from '../utils/storage';
import type { AppState } from '../types/finance';
import { useAuth } from '../store/AuthContext';

interface SettingsPageProps {
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function SettingsPage({ onToast }: SettingsPageProps) {
  const { state, updateSettings, importData, resetData } = useFinance();
  const { signOut } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('No backup selected');

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedFileName('No backup selected');
      return;
    }

    setSelectedFileName(file.name);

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
            language: 'en'
          }
        };

        importData(migratedState);
        onToast('Backup imported successfully.', 'success');
      } catch {
        onToast('Invalid backup file.', 'error');
      }

      event.target.value = '';
      setSelectedFileName('No backup selected');
    };

    reader.readAsText(file);
  }

  function handleReset() {
    const confirmed = window.confirm('Reset all Latte data? This action cannot be undone.');
    if (!confirmed) return;

    clearState();
    resetData();
    onToast('Data reset successfully.', 'info');
  }

  return (
    <div className="page-grid">
      <section className="panel wide-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Settings</p>
            <h1>App controls</h1>
          </div>
        </div>

        <div className="settings-list">
          <label className="settings-row">
            <div>
              <strong>Theme</strong>
              <span>Choose light or dark mode.</span>
            </div>

            <select
              value={state.settings.theme}
              onChange={(event) => updateSettings({ theme: event.target.value as 'light' | 'dark' })}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>

          <label className="settings-row">
            <div>
              <strong>Privacy mode</strong>
              <span>Hide money amounts.</span>
            </div>

            <input
              type="checkbox"
              checked={state.settings.privacy}
              onChange={(event) => updateSettings({ privacy: event.target.checked })}
            />
          </label>

          <div className="settings-row">
            <div>
              <strong>Backup data</strong>
              <span>Export a JSON file for device transfer or manual sync.</span>
            </div>

            <button className="secondary-button" type="button" onClick={() => exportState(state)}>
              Export
            </button>
          </div>

          <div className="settings-row import-row">
            <div>
              <strong>Restore data</strong>
              <span>Import a backup JSON file from another device.</span>
            </div>

            <div className="latte-file-picker">
              <input
                ref={fileInputRef}
                className="latte-file-input"
                type="file"
                accept="application/json"
                onChange={handleImport}
              />

              <button
                className="secondary-button file-picker-button"
                type="button"
                onClick={() => fileInputRef.current?.click()}
              >
                Choose Backup
              </button>

              <span className="file-picker-name">{selectedFileName}</span>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <strong>Account session</strong>
              <span>Sign out from this device.</span>
            </div>

            <button
              className="secondary-button"
              type="button"
              onClick={async () => {
                await signOut();
                onToast('Signed out successfully.', 'info');
              }}
            >
              Sign Out
            </button>
          </div>

          <div className="settings-row danger-zone">
            <div>
              <strong>Reset data</strong>
              <span>Delete all accounts, transactions, and budgets.</span>
            </div>

            <button className="danger-button" type="button" onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}