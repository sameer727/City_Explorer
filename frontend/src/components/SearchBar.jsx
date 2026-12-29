import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search cities or landmarks...',
  className = '',
  ariaLabel = 'Search'
}) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-[14px] border border-sand bg-white px-3.5 py-2.5 shadow-soft transition focus-within:border-forest dark:border-night-border dark:bg-night-surface dark:focus-within:border-sage ${className}`}
    >
      <Search className="h-4 w-4 shrink-0 text-ink-muted dark:text-night-muted" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none dark:text-night-text"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="rounded-md p-0.5 text-ink-muted hover:bg-sand-soft hover:text-ink dark:hover:bg-night-elevated"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
