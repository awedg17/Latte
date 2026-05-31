import { useFinance } from '../../store/FinanceContext';

interface HeaderProps {
  onAddTransaction: () => void;
}

export function Header({ onAddTransaction }: HeaderProps) {
  const { state, updateSettings } = useFinance();
  const { settings } = state;
  const logoSrc = `${import.meta.env.BASE_URL}latte-logo.png`;

  return (
    <header className="app-header">
      <div className="brand-block">
        <div className="brand-row">
          <span
            className="brand-mark"
            aria-hidden="true"
            style={{
              width: 42,
              height: 42,
              minWidth: 42,
              maxWidth: 42,
              minHeight: 42,
              maxHeight: 42,
              overflow: 'hidden',
              padding: 0,
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <img
              src={logoSrc}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                maxWidth: '100%',
                maxHeight: '100%',
                display: 'block',
                objectFit: 'cover',
                borderRadius: 'inherit'
              }}
            />
          </span>

          <div>
            <span className="brand-name">Latte</span>
            <p className="brand-subtitle">Track money. Stay calm.</p>
          </div>
        </div>
      </div>

      <div className="header-actions">
        <button
          className="ghost-button compact"
          type="button"
          onClick={() => updateSettings({ privacy: !settings.privacy })}
          aria-label={settings.privacy ? 'Show money amounts' : 'Hide money amounts'}
        >
          {settings.privacy ? 'Show' : 'Hide'}
        </button>

        <button
          className="ghost-button compact"
          type="button"
          onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
          aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {settings.theme === 'dark' ? 'Light' : 'Dark'}
        </button>

        <button className="primary-button header-add" type="button" onClick={onAddTransaction}>
          + Transaction
        </button>
      </div>
    </header>
  );
}