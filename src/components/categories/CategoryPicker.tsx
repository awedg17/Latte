import { useMemo, useState } from 'react';
import type { CategoryGroup, CategoryItem } from '../../constants/categories';

interface CategoryPickerProps {
  open: boolean;
  title: string;
  groups: CategoryGroup[];
  selected: string;
  onSelect: (category: string) => void;
  onClose: () => void;
}

export function CategoryPicker({ open, title, groups, selected, onSelect, onClose }: CategoryPickerProps) {
  const [activeGroup, setActiveGroup] = useState(groups[0]?.id || '');
  const [query, setQuery] = useState('');
  const [customCategory, setCustomCategory] = useState('');

  const flatItems = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const activeItems = groups.find((group) => group.id === activeGroup)?.items || flatItems;

  const items = query.trim()
    ? flatItems.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
    : activeItems;

  function choose(item: CategoryItem | string) {
    const value = typeof item === 'string' ? item.trim() : item.id;

    if (!value) return;

    onSelect(value);
    setQuery('');
    setCustomCategory('');
    onClose();
  }

  if (!open) return null;

  return (
    <div className="category-picker-backdrop" role="dialog" aria-modal="true">
      <div className="category-picker">
        <div className="category-picker-header">
          <div>
            <p className="eyebrow">Category</p>
            <h2>{title}</h2>
          </div>

          <button className="icon-button" type="button" onClick={onClose} aria-label="Close category picker">
            ×
          </button>
        </div>

        <input
          value={query}
          placeholder="Search category..."
          onChange={(event) => setQuery(event.target.value)}
        />

        {!query.trim() ? (
          <div className="category-group-tabs">
            {groups.map((group) => (
              <button
                key={group.id}
                type="button"
                className={activeGroup === group.id ? 'active' : ''}
                onClick={() => setActiveGroup(group.id)}
              >
                {group.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="category-grid">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={selected === item.id ? 'category-option active' : 'category-option'}
              onClick={() => choose(item)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="custom-category-box">
          <label className="field-label">
            Add custom category
            <div className="inline-input-row">
              <input
                value={customCategory}
                placeholder="Example: campus coffee"
                onChange={(event) => setCustomCategory(event.target.value)}
              />

              <button className="secondary-button" type="button" onClick={() => choose(customCategory)}>
                Add
              </button>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}