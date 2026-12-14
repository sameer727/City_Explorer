import { useEffect, useState } from 'react';
import { Phone, ShieldAlert, Thermometer, Bus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const INTERNATIONAL_SOS = {
  paris: { police: '112 / 17', medical: '15', tourist: '112', transit: 'Metro + RER trains cover all of Paris; grab a Navigo Easy pass.' },
  rome: { police: '112', medical: '118', tourist: '060608', transit: 'Validate bus/tram tickets before boarding; Metro Lines A & B reach major sights.' },
  london: { police: '999', medical: '999', tourist: '101', transit: 'Use contactless bank card or Oyster Card on the Tube and red buses.' },
  tokyo: { police: '110', medical: '119', tourist: '050-3816-2787', transit: 'Get a Suica or Pasmo IC card on your phone for effortless JR & Metro transfers.' },
  dubai: { police: '999', medical: '998', tourist: '800-4438', transit: 'RTA Dubai Metro Red/Green lines and Nol Cards make airport and downtown transit seamless.' }
};

export default function CitySurvivalGuide({ cityName = 'Mumbai' }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const intl = INTERNATIONAL_SOS[cityName.toLowerCase()];
  const contacts = intl
    ? [
        { num: intl.police, label: 'Police SOS', bg: 'bg-rose-50 dark:bg-rose-950/40', color: 'text-rose-600' },
        { num: intl.medical, label: 'Ambulance', bg: 'bg-emerald-50 dark:bg-emerald-950/40', color: 'text-emerald-600' },
        { num: intl.tourist, label: 'Tourist Help', bg: 'bg-sky-50 dark:bg-sky-950/40', color: 'text-sky-600' }
      ]
    : [
        { num: '112', label: 'Police SOS', bg: 'bg-rose-50 dark:bg-rose-950/40', color: 'text-rose-600' },
        { num: '102', label: 'Ambulance', bg: 'bg-emerald-50 dark:bg-emerald-950/40', color: 'text-emerald-600' },
        { num: '1363', label: 'Tourist Help', bg: 'bg-sky-50 dark:bg-sky-950/40', color: 'text-sky-600' }
      ];

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="cartoon-btn px-4 py-2 rounded-full bg-rose-500 text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayPink flex items-center gap-1.5"
      >
        <ShieldAlert className="h-4 w-4" />
        <span>City Survival & SOS Helplines 🆘</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${cityName} Survival Guide`}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="w-full max-w-xl bg-white dark:bg-slate-950 rounded-[2.5rem] border-4 border-[#1E1B4B] shadow-clay p-6 text-left space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b-4 border-indigo-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center font-black text-xl border-2 border-[#1E1B4B]">
                    🆘
                  </div>
                  <div>
                    <h3 className="font-display font-black text-xl text-[#1E1B4B] dark:text-white">
                      {cityName} Survival Guide
                    </h3>
                    <span className="text-[10px] font-bold text-rose-500">24/7 Emergency Helplines & Local Tips</span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close survival guide"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full bg-slate-100 dark:bg-slate-900 border-2 border-[#1E1B4B] hover:bg-rose-500 hover:text-white transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Emergency Numbers Grid */}
              <div>
                <h4 className="font-display font-black text-xs text-[#1E1B4B] dark:text-white uppercase mb-2 flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-rose-500" /> One-Touch Emergency Contacts
                </h4>

                <div className="grid grid-cols-3 gap-2">
                  {contacts.map((c) => (
                    <a
                      key={c.label}
                      href={`tel:${c.num.replace(/\s+/g, '')}`}
                      className={`p-3 rounded-2xl ${c.bg} border-2 border-[#1E1B4B] text-center cartoon-btn`}
                    >
                      <p className={`font-display font-black text-base ${c.color} tabular-nums`}>{c.num}</p>
                      <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{c.label}</p>
                    </a>
                  ))}
                </div>
              </div>

              {/* Local Transit & Hacks */}
              <div className="space-y-2">
                <h4 className="font-display font-black text-xs text-[#1E1B4B] dark:text-white uppercase flex items-center gap-1.5">
                  <Bus className="h-4 w-4 text-cartoon-blue" /> Local Transit & Taxi Advice
                </h4>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-[#1E1B4B] text-xs font-bold text-slate-600 dark:text-slate-300 space-y-1.5">
                  {intl ? (
                    <p>🚆 <strong>Local Transit:</strong> {intl.transit}</p>
                  ) : (
                    <>
                      <p>🚕 <strong>Cab Apps:</strong> Uber and Ola operate extensively in {cityName}. Always confirm meter status before auto-rickshaw rides.</p>
                      <p>🚆 <strong>Public Transit:</strong> Metro trains offer the fastest traffic-free travel during peak hours (08:00–10:00 AM & 06:00–08:00 PM).</p>
                    </>
                  )}
                </div>
              </div>

              {/* Best Season & Packing Tips */}
              <div className="space-y-2">
                <h4 className="font-display font-black text-xs text-[#1E1B4B] dark:text-white uppercase flex items-center gap-1.5">
                  <Thermometer className="h-4 w-4 text-cartoon-yellow" /> Climate & Packing Tips
                </h4>
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border-2 border-[#1E1B4B] text-xs font-bold text-amber-900 dark:text-amber-300 space-y-1.5">
                  <p>🌤️ <strong>Best Months:</strong> October through March offers pleasant weather for sightseeing in most Indian destinations.</p>
                  <p>🎒 <strong>Essentials:</strong> Comfortable walking shoes, refillable water bottle, offline maps, and SPF sunscreen.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-3 rounded-full bg-cartoon-blue text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayBlue cartoon-btn"
              >
                Got It, Stay Safe! 🚀
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
