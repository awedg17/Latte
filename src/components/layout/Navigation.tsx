import type { PageId } from '../../types/finance';

const navItems: Array<{ id: PageId; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'wallet', label: 'Wallet', icon: '▣' },
  { id: 'budget', label: 'Budget', icon: '◎' },
  { id: 'insights', label: 'Insight', icon: '✦' },
  { id: 'settings', label: 'Set', icon: '⚙' }
];

interface NavigationProps {
  page: PageId;
  onChange: (page: PageId) => void;
}

export function Navigation({ page, onChange }: NavigationProps) {
  return (
    <nav className="app-nav" aria-label="Navigasi utama">
      {navItems.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${page === item.id ? 'active' : ''}`}
          type="button"
          onClick={() => onChange(item.id)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
