import type { PageId } from '../../types/finance';

const navItems: Array<{ id: PageId; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'wallet', label: 'Wallet', icon: '▣' },
  { id: 'budget', label: 'Budget', icon: '◎' },
  { id: 'insights', label: 'Insights', icon: '✦' },
  { id: 'settings', label: 'Settings', icon: '⚙' }
];

interface NavigationProps {
  page: PageId;
  onChange: (page: PageId) => void;
}

export function Navigation({ page, onChange }: NavigationProps) {
  return (
    <nav className="app-nav" aria-label="Main navigation">
      {navItems.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${page === item.id ? 'active' : ''}`}
          type="button"
          onClick={() => onChange(item.id)}
          aria-current={page === item.id ? 'page' : undefined}
        >
          <span className="nav-icon" aria-hidden="true">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}