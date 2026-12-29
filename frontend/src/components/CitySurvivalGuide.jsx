import { useEffect, useState } from 'react';
import { Phone, ShieldAlert, Thermometer, Bus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const INTERNATIONAL_SOS = {
  paris: { police: '112 / 17', medical: '15', tourist: '112', transit: 'Metro + RER trains cover all of Paris; grab a Navigo Easy pass.' },
  rome: { police: '112', medical: '118', tourist: '060608', transit: 'Validate bus/tram tickets before boarding; Metro Lines A & B reach major sights.' },
  london: { police: '999', medical: '999', tourist: '101', transit: 'Use contactless bank card or Oyster Card on the Tube and red buses.' },
  tokyo: { police: '110', medical: '119', tourist: '050-3816-2787', transit: 'Use a Suica or Pasmo IC card on your phone for seamless JR & Metro transfers.' },
  dubai: { police: '999', medical: '998', tourist: '800-4438', transit: 'RTA Dubai Metro Red/Green lines and Nol Cards connect the airport and downtown.' }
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
        { num: intl.police, label: 'Police' },
        { num: intl.medical, label: 'Ambulance' },
        { num: intl.tourist, label: 'Tourist help' }
      ]
    : [
        { num: '112', label: 'Police' },
        { num: '102', label: 'Ambulance' },
        { num: '1363', label: 'Tourist help' }
      ];

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-[12px] border border-clay/40 bg-clay-light px-3.5 py-2 text-xs font-medium text-clay-deep transition hover:bg-clay hover:text-white dark:border-clay/40 dark:bg-clay/15 dark:text-clay"
      >
        <ShieldAlert className="h-3.5 w-3.5" />
        <span>SOS &amp; essentials</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${cityName} essential travel guide`}
              initial={{ scale: 0.96, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-[22px] border border-sand bg-white p-6 text-left shadow-elevated dark:border-night-border dark:bg-night-surface"
            >
              <div className="flex items-start justify-between gap-3 border-b border-sand pb-4 dark:border-night-border">
                <div>
                  <h3 className="font-display text-2xl font-normal text-ink dark:text-night-text">
                    {cityName} survival guide
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted">
                    Emergency contacts, transit tips, and packing notes
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close survival guide"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-sand-soft dark:hover:bg-night-elevated"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink dark:text-night-text">
                    <Phone className="h-3.5 w-3.5 text-clay" />
                    Emergency contacts
                  </h4>
                  <div className="grid grid-cols-3 gap-2.5">
                    {contacts.map((c) => (
                      <a
                        key={c.label}
                        href={`tel:${c.num.replace(/\s+/g, '')}`}
                        className="rounded-[14px] border border-sand bg-canvas p-3 text-center transition hover:border-clay dark:border-night-border dark:bg-night-elevated"
                      >
                        <p className="font-display text-lg font-medium text-clay-deep tabular-nums dark:text-clay">
                          {c.num}
                        </p>
                        <p className="text-[11px] text-ink-muted dark:text-night-muted">{c.label}</p>
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink dark:text-night-text">
                    <Bus className="h-3.5 w-3.5 text-forest dark:text-sage" />
                    Local transit
                  </h4>
                  <div className="space-y-1.5 rounded-[14px] border border-sand bg-canvas/70 p-4 text-xs leading-relaxed text-ink-muted dark:border-night-border dark:bg-night-elevated dark:text-night-muted">
                    {intl ? (
                      <p>{intl.transit}</p>
                    ) : (
                      <>
                        <p>Ride-hailing apps operate widely in {cityName}. Confirm meter fares before starting auto-rickshaw trips.</p>
                        <p>Metro and suburban rail are typically fastest during morning and evening peak hours.</p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink dark:text-night-text">
                    <Thermometer className="h-3.5 w-3.5 text-mustard-deep" />
                    Climate &amp; essentials
                  </h4>
                  <div className="space-y-1.5 rounded-[14px] border border-sand bg-mustard-light/60 p-4 text-xs leading-relaxed text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-text">
                    <p>Carry comfortable walking shoes, a refillable bottle, offline maps, and sun protection.</p>
                  </div>
                </div>
              </div>

              <button type="button" onClick={() => setIsOpen(false)} className="btn-primary mt-6 w-full">
                Close guide
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
