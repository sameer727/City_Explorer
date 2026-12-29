import { useEffect, useState } from 'react';

const CURRENCIES = {
  INR: { symbol: '₹', rate: 1 },
  USD: { symbol: '$', rate: 0.012 },
  EUR: { symbol: '€', rate: 0.011 },
  JPY: { symbol: '¥', rate: 1.85 }
};

const TRAVEL_STYLES = {
  budget: { label: 'Budget', hotelPerNight: 1200, foodPerDay: 500, transportPerDay: 300, ticketsPerDay: 400 },
  standard: { label: 'Comfort', hotelPerNight: 3500, foodPerDay: 1200, transportPerDay: 800, ticketsPerDay: 1000 },
  luxury: { label: 'Luxury', hotelPerNight: 9500, foodPerDay: 3000, transportPerDay: 2500, ticketsPerDay: 2500 }
};

const CITY_MULTIPLIERS = {
  mumbai: 1.15,
  delhi: 1.05,
  jaipur: 0.9,
  udaipur: 1.0,
  goa: 1.1,
  varanasi: 0.8,
  paris: 2.8,
  tokyo: 2.6,
  london: 3.0,
  dubai: 2.9,
  rome: 2.5
};

const QUICK_CITIES = ['Mumbai', 'Delhi', 'Jaipur', 'Goa', 'Udaipur', 'Paris', 'Tokyo', 'Dubai'];

export default function TripBudgetCalculator({ defaultCity = 'Mumbai', compact = false }) {
  const [city, setCity] = useState(defaultCity);
  const [days, setDays] = useState(3);
  const [people, setPeople] = useState(2);
  const [style, setStyle] = useState('standard');
  const [currency, setCurrency] = useState('INR');

  useEffect(() => {
    setCity(defaultCity);
  }, [defaultCity]);

  const selectedStyle = TRAVEL_STYLES[style];
  const curr = CURRENCIES[currency];
  const multiplier = CITY_MULTIPLIERS[city.toLowerCase()] || 1;
  const hotelNights = days > 1 ? days - 1 : 0;

  const totalHotel = Math.round(selectedStyle.hotelPerNight * hotelNights * Math.ceil(people / 2) * multiplier);
  const totalFood = Math.round(selectedStyle.foodPerDay * days * people * multiplier);
  const totalTransport = Math.round(selectedStyle.transportPerDay * days * people * multiplier);
  const totalTickets = Math.round(selectedStyle.ticketsPerDay * days * people * multiplier);

  const totalCostINR = totalHotel + totalFood + totalTransport + totalTickets;
  const convertedTotal = Math.round(totalCostINR * curr.rate);
  const convertedPerPerson = Math.round((totalCostINR / people) * curr.rate);

  return (
    <div className={`rounded-[22px] border border-sand bg-white text-left shadow-soft dark:border-night-border dark:bg-night-surface ${compact ? 'p-5' : 'p-6 sm:p-8'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4 dark:border-night-border">
        <div>
          <h3 className={`font-display font-normal text-ink dark:text-night-text ${compact ? 'text-xl' : 'text-2xl'}`}>
            Trip budget estimator
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted">
            Rough daily cost estimate for {city}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-[10px] border border-sand bg-canvas p-1 dark:border-night-border dark:bg-night-elevated">
          {Object.keys(CURRENCIES).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCurrency(c)}
              className={`rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition ${
                currency === c
                  ? 'bg-forest text-white'
                  : 'text-ink-muted hover:text-ink dark:text-night-muted'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {!compact && (
        <div className="mt-5 flex flex-wrap gap-2">
          {QUICK_CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                city.toLowerCase() === c.toLowerCase()
                  ? 'bg-forest text-white'
                  : 'border border-sand bg-canvas text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-muted'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className={`mt-6 grid gap-6 ${compact ? 'grid-cols-1' : 'lg:grid-cols-2'}`}>
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-ink-muted dark:text-night-muted">Duration</p>
            <div className="flex gap-2">
              {[1, 3, 5, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`flex-1 rounded-[10px] border py-2 text-xs font-medium tabular-nums transition ${
                    days === d
                      ? 'border-forest bg-forest text-white'
                      : 'border-sand bg-white text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-muted'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-ink-muted dark:text-night-muted">Travelers</p>
            <div className="flex gap-2">
              {[1, 2, 4, 6].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeople(p)}
                  className={`flex-1 rounded-[10px] border py-2 text-xs font-medium tabular-nums transition ${
                    people === p
                      ? 'border-forest bg-forest text-white'
                      : 'border-sand bg-white text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-muted'
                  }`}
                >
                  {p === 1 ? 'Solo' : `${p}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-ink-muted dark:text-night-muted">Style</p>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(TRAVEL_STYLES).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`rounded-[10px] border py-2 text-xs font-medium transition ${
                    style === s
                      ? 'border-forest bg-forest text-white'
                      : 'border-sand bg-white text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-muted'
                  }`}
                >
                  {TRAVEL_STYLES[s].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[18px] bg-forest p-6 text-white tabular-nums">
          <div>
            <p className="text-xs text-white/75">Estimated total for {city}</p>
            <p className="mt-2 font-display text-4xl font-normal text-mustard">
              {curr.symbol}{convertedTotal.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-white/80">
              {curr.symbol}{convertedPerPerson.toLocaleString()} per traveler
            </p>
          </div>

          <div className="mt-6 space-y-2 border-t border-white/15 pt-4 text-xs text-white/85">
            <div className="flex justify-between">
              <span>Stay ({hotelNights === 0 ? 'day trip' : `${hotelNights} ${hotelNights === 1 ? 'night' : 'nights'}`})</span>
              <span className="font-medium text-white">{curr.symbol}{Math.round(totalHotel * curr.rate).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Meals ({days} {days === 1 ? 'day' : 'days'})</span>
              <span className="font-medium text-white">{curr.symbol}{Math.round(totalFood * curr.rate).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Local transport</span>
              <span className="font-medium text-white">{curr.symbol}{Math.round(totalTransport * curr.rate).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Entry tickets</span>
              <span className="font-medium text-white">{curr.symbol}{Math.round(totalTickets * curr.rate).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
