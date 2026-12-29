import { useState } from 'react';
import { CheckCircle2, Circle, Plus, RotateCcw } from 'lucide-react';

const PACKING_PRESETS = {
  beach: {
    label: 'Coastal & beach',
    items: ['Swimwear', 'Sunscreen SPF 50+', 'Sunglasses & hat', 'Sandals', 'Waterproof phone pouch', 'Light towel']
  },
  mountain: {
    label: 'Mountains & hills',
    items: ['Thermal layers', 'Windproof jacket', 'Walking boots', 'Woolen socks', 'Lip balm & moisturizer', 'Power bank']
  },
  heritage: {
    label: 'Heritage & city',
    items: ['Comfortable sneakers', 'Breathable cotton layers', 'Modest temple scarf', 'Refillable bottle', 'Camera', 'Wet wipes']
  },
  foodie: {
    label: 'Food & markets',
    items: ['Casual evening outfits', 'Small crossbody bag', 'Emergency cash', 'Digestive tablets', 'Hand sanitizer', 'Umbrella']
  }
};

const UNIVERSAL_ITEMS = ['Photo ID / Passport', 'Booking confirmations', 'Phone charger & adapter', 'Personal medicines'];

export default function PackingListGenerator() {
  const [preset, setPreset] = useState('heritage');
  const [checkedItems, setCheckedItems] = useState({});
  const [customItems, setCustomItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');

  const allItems = [...UNIVERSAL_ITEMS, ...PACKING_PRESETS[preset].items, ...customItems];

  const toggleItem = (item) => setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));

  const handleAddCustom = (e) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed || allItems.includes(trimmed)) return;
    setCustomItems((prev) => [...prev, trimmed]);
    setNewItemText('');
  };

  const completedCount = allItems.filter((item) => checkedItems[item]).length;
  const progressPercent = allItems.length ? Math.round((completedCount / allItems.length) * 100) : 0;

  return (
    <div className="rounded-[22px] border border-sand bg-white p-6 text-left shadow-soft sm:p-8 dark:border-night-border dark:bg-night-surface">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-5 dark:border-night-border">
        <div>
          <h3 className="font-display text-2xl font-normal text-ink dark:text-night-text">
            Packing checklist
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums dark:text-night-muted">
            {completedCount} of {allItems.length} packed ({progressPercent}%)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-2 w-28 overflow-hidden rounded-full bg-sand-soft dark:bg-night-elevated">
            <div
              className="h-full rounded-full bg-forest transition-all duration-300 dark:bg-mustard"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => setCheckedItems({})}
              aria-label="Reset checklist"
              className="rounded-lg border border-sand p-1.5 text-ink-muted hover:bg-sand-soft hover:text-ink dark:border-night-border dark:hover:bg-night-elevated"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {Object.keys(PACKING_PRESETS).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setPreset(key);
              setCheckedItems({});
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              preset === key
                ? 'bg-forest text-white'
                : 'border border-sand bg-canvas text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-muted'
            }`}
          >
            {PACKING_PRESETS[key].label}
          </button>
        ))}
      </div>

      <form onSubmit={handleAddCustom} className="mt-5 flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add a custom item..."
          aria-label="Add custom packing item"
          className="editorial-input flex-1"
        />
        <button type="submit" className="btn-primary shrink-0 px-4">
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {allItems.map((item) => {
          const isDone = Boolean(checkedItems[item]);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isDone}
              onClick={() => toggleItem(item)}
              className={`flex w-full items-center gap-3 rounded-[14px] border px-4 py-3 text-left text-sm transition ${
                isDone
                  ? 'border-forest/30 bg-forest-light text-forest line-through opacity-75 dark:border-sage/30 dark:bg-forest/20 dark:text-sage'
                  : 'border-sand bg-canvas/50 text-ink hover:border-sand-strong dark:border-night-border dark:bg-night-elevated/60 dark:text-night-text'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-forest dark:text-sage" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-ink-subtle" />
              )}
              <span>{item}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
