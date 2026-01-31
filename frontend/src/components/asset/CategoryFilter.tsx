import { AssetCategory, CATEGORY_LABELS } from '../../types';

interface CategoryFilterProps {
  selected: AssetCategory | null;
  onChange: (category: AssetCategory | null) => void;
}

const categories: (AssetCategory | null)[] = [
  null,
  'ACCOUNT',
  'DOMAIN',
  'LICENSE',
  'NFT',
  'SOFTWARE',
  'OTHER',
];

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide py-2 px-4">
      {categories.map((category) => (
        <button
          key={category || 'all'}
          onClick={() => onChange(category)}
          className={`flex-shrink-0 px-4 py-2 rounded-pill text-sm font-medium transition-colors ${
            selected === category
              ? 'bg-accent-copper text-white'
              : 'bg-bg-card text-text-secondary hover:text-text-primary'
          }`}
        >
          {category ? CATEGORY_LABELS[category] : 'All'}
        </button>
      ))}
    </div>
  );
}
