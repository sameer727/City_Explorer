export default function FilterChips({ options, value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Category filters">
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              active
                ? 'bg-forest text-white dark:bg-mustard dark:text-ink'
                : 'border border-sand bg-white text-ink-muted hover:border-sand-strong hover:text-ink dark:border-night-border dark:bg-night-surface dark:text-night-muted dark:hover:text-night-text'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
