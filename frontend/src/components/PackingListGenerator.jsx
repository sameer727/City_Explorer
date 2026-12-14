import { useState } from 'react';
import { CheckCircle2, Circle, Sparkles, Plus, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

const PACKING_PRESETS = {
  beach: {
    label: 'Beach & Tropical 🏖️',
    items: ['Swimwear / Trunks 🩳', 'Sunscreen SPF 50+ 🧴', 'Sunglasses & Straw Hat 🕶️', 'Flip-Flops / Sand Shoes 🩴', 'Waterproof Phone Pouch 📱', 'Beach Towel & Tote Bag 🎒']
  },
  mountain: {
    label: 'Mountain & Trekking 🏔️',
    items: ['Thermal Innerwear ❄️', 'Windproof Heavy Jacket 🧥', 'Sturdy Trekking Boots 🥾', 'Woolen Socks & Beanie 🧦', 'Lip Balm & Moisturizer 💄', 'Power Bank & Flashlight 🔦']
  },
  heritage: {
    label: 'Culture & Sightseeing 🏰',
    items: ['Comfortable Walking Sneakers 👟', 'Breathable Cotton Shirts 👕', 'Modest Temple Attire 🧣', 'Refillable Water Bottle 🍼', 'Camera or Tripod 📸', 'Hand Sanitizer & Wipes 🧼']
  },
  foodie: {
    label: 'City Foodie & Nightlife 🌆',
    items: ['Stylish Casual Outfits 👗', 'Digestive Tablets 💊', 'E-Wallet / Emergency Cash 💵', 'Portable Breath Mints 🍬', 'Crossbody Anti-Theft Bag 👜', 'Evening Shoes 👠']
  }
};

const UNIVERSAL_ITEMS = [
  'Government Photo ID / Passport 🆔',
  'Tickets & Booking Confirmations 🎟️',
  'Mobile Charger & Universal Adapter 🔌',
  'Personal Medicines & First Aid 💊'
];

export default function PackingListGenerator() {
  const [preset, setPreset] = useState('beach');
  const [checkedItems, setCheckedItems] = useState({});
  const [customItems, setCustomItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');

  const currentPreset = PACKING_PRESETS[preset];
  const allItems = [...UNIVERSAL_ITEMS, ...currentPreset.items, ...customItems];

  const toggleItem = (item) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    if (!allItems.includes(trimmed)) {
      setCustomItems((prev) => [...prev, trimmed]);
    }
    setNewItemText('');
  };

  const completedCount = allItems.filter((item) => checkedItems[item]).length;
  const progressPercent = allItems.length ? Math.round((completedCount / allItems.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="p-6 sm:p-8 rounded-[2.5rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay text-left my-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-indigo-100 dark:border-slate-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-cartoon-purple">
            Smart Luggage Assistant 🎒
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-black text-[#1E1B4B] dark:text-white flex items-center gap-2 mt-1">
            Interactive Packing Checklist <Sparkles className="h-6 w-6 text-cartoon-yellow" />
          </h3>
        </div>

        {/* Progress Badge + Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-3 bg-cartoon-yellowSoft px-4 py-2 rounded-full border-2 border-[#1E1B4B] tabular-nums">
            <span className="font-display font-black text-xs text-[#1E1B4B]">
              {completedCount} / {allItems.length} Packed ({progressPercent}%)
            </span>
            <div className="w-16 h-3 bg-white rounded-full border-2 border-[#1E1B4B] overflow-hidden">
              <div
                className="h-full bg-cartoon-pink transition-all duration-200 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => setCheckedItems({})}
              aria-label="Reset checked packing items"
              className="cartoon-btn p-2 rounded-full bg-slate-100 dark:bg-slate-900 border-2 border-[#1E1B4B] text-[#1E1B4B] dark:text-white"
              title="Reset Checks"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {Object.keys(PACKING_PRESETS).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setPreset(key);
              setCheckedItems({});
            }}
            className={`py-3 px-3 rounded-2xl font-display text-xs font-black border-2 border-[#1E1B4B] transition cartoon-btn truncate ${
              preset === key
                ? 'bg-cartoon-purple text-white shadow-clay'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {PACKING_PRESETS[key].label}
          </button>
        ))}
      </div>

      {/* Add Custom Item */}
      <form onSubmit={handleAddCustom} className="mb-5 flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add custom item (e.g. Travel Pillow, Drone)..."
          aria-label="Add custom packing item"
          className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-[#1E1B4B] text-xs font-bold text-[#1E1B4B] dark:text-white focus:outline-none"
        />
        <button
          type="submit"
          className="cartoon-btn px-4 py-2.5 rounded-2xl bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayYellow flex items-center gap-1"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      {/* Item Checklist Grid */}
      <div className="grid gap-3 sm:grid-cols-2">
        {allItems.map((item) => {
          const isDone = !!checkedItems[item];
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isDone}
              onClick={() => toggleItem(item)}
              className={`w-full text-left p-3.5 rounded-2xl border-2 border-[#1E1B4B] flex items-center gap-3 cursor-pointer transition cartoon-card ${
                isDone
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 line-through opacity-80'
                  : 'bg-slate-50 dark:bg-slate-900 text-[#1E1B4B] dark:text-white'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-slate-400 shrink-0" />
              )}
              <span className="font-display font-black text-xs flex-1">{item}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
