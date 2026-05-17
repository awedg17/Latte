import { useFinance } from '../../store/FinanceContext';

interface HeaderProps {
  onAddTransaction: () => void;
}

export function Header({ onAddTransaction }: HeaderProps) {
  const { state, updateSettings } = useFinance();
  const { settings } = state;

  return (
    <header className="app-header">
      <div>
        <div className="brand-row">
          <span className="brand-mark">🐪</span>
          <span className="brand-name">Camel</span>
        </div>
        <p className="brand-subtitle">Track money. Stay calm.</p>
      </div>

      <div className="header-actions">
        <button
          className="ghost-button compact"
          type="button"
          onClick={() => updateSettings({ privacy: !settings.privacy })}
        >
          {settings.privacy ? 'Show' : 'Hide'}
        </button>
        <button
          className="ghost-button compact"
          type="button"
          onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
        >
          {settings.theme === 'dark' ? 'Light' : 'Dark'}
        </button>
        <button className="primary-button header-add" type="button" onClick={onAddTransaction}>
          + Add
        </button>
      </div>
    </header>
  );
}
