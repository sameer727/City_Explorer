import { useEffect, useState } from 'react';
import { Calculator, Wallet, Users, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const CURRENCIES = {
  INR: { symbol: '₹', rate: 1, label: 'Indian Rupee (INR)' },
  USD: { symbol: '$', rate: 0.012, label: 'US Dollar (USD)' },
  EUR: { symbol: '€', rate: 0.011, label: 'Euro (EUR)' },
  JPY: { symbol: '¥', rate: 1.85, label: 'Japanese Yen (JPY)' }
};

const TRAVEL_STYLES = {
  budget: { label: 'Backpacker 🎒', hotelPerNight: 1200, foodPerDay: 500, transportPerDay: 300, ticketsPerDay: 400 },
  standard: { label: 'Comfort 🏨', hotelPerNight: 3500, foodPerDay: 1200, transportPerDay: 800, ticketsPerDay: 1000 },
  luxury: { label: 'Luxury VIP 👑', hotelPerNight: 9500, foodPerDay: 3000, transportPerDay: 2500, ticketsPerDay: 2500 }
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

export default function TripBudgetCalculator({ defaultCity = 'Mumbai' }) {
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="p-6 sm:p-8 rounded-[2.5rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay text-left my-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-indigo-100 dark:border-slate-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-cartoon-pink">
            Smart Expense Estimator 💡
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-black text-[#1E1B4B] dark:text-white flex items-center gap-2 mt-1">
            Trip Budget Calculator <Calculator className="h-6 w-6 text-cartoon-yellow" />
          </h3>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-full border-2 border-[#1E1B4B]">
          {Object.keys(CURRENCIES).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCurrency(c)}
              className={`px-3 py-1 rounded-full font-display text-xs font-black transition cartoon-btn ${
                currency === c
                  ? 'bg-cartoon-yellow text-[#1E1B4B] shadow-clayYellow border-2 border-[#1E1B4B]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#1E1B4B]'
              }`}
            >
              {CURRENCIES[c].symbol} {c}
            </button>
          ))}
        </div>
      </div>

      {/* City Selector Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-black text-slate-500 dark:text-slate-400 mr-1">Destination:</span>
        {QUICK_CITIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCity(c)}
            className={`cartoon-btn px-3 py-1 rounded-full font-display text-xs font-black border-2 border-[#1E1B4B] ${
              city.toLowerCase() === c.toLowerCase()
                ? 'bg-cartoon-pink text-white shadow-clayPink'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-cartoon-blue" /> Trip Duration (Days)
            </label>
            <div className="flex items-center gap-2 sm:gap-3">
              {[1, 3, 5, 7, 10].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`flex-1 py-2.5 rounded-2xl font-display text-xs font-black border-2 border-[#1E1B4B] transition cartoon-btn tabular-nums ${
                    days === d
                      ? 'bg-cartoon-blue text-white shadow-clayBlue'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d} {d === 1 ? 'Day' : 'Days'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-cartoon-pink" /> Number of Travelers
            </label>
            <div className="flex items-center gap-2 sm:gap-3">
              {[1, 2, 4, 6].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeople(p)}
                  className={`flex-1 py-2.5 rounded-2xl font-display text-xs font-black border-2 border-[#1E1B4B] transition cartoon-btn tabular-nums ${
                    people === p
                      ? 'bg-cartoon-pink text-white shadow-clayPink'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {p === 1 ? 'Solo' : `${p} People`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Wallet className="h-4 w-4 text-cartoon-purple" /> Travel Style & Comfort
            </label>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(TRAVEL_STYLES).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`py-2.5 px-2 rounded-2xl font-display text-[11px] font-black border-2 border-[#1E1B4B] transition cartoon-btn truncate ${
                    style === s
                      ? 'bg-cartoon-yellow text-[#1E1B4B] shadow-clayYellow'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {TRAVEL_STYLES[s].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cost Summary Box */}
        <div className="p-6 rounded-[2rem] bg-gradient-to-br from-[#1E1B4B] to-[#312E81] text-white border-3 border-[#1E1B4B] shadow-soft flex flex-col justify-between tabular-nums">
          <div>
            <span className="text-[10px] font-black uppercase text-cartoon-pink tracking-widest">
              Estimated Total Cost for {city}
            </span>
            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              <span className="font-display text-4xl sm:text-5xl font-black text-cartoon-yellow">
                {curr.symbol} {convertedTotal.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-sky-200">
                ({curr.symbol} {convertedPerPerson.toLocaleString()} / person)
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t-2 border-indigo-900/60 space-y-2 text-xs font-bold text-slate-200">
            <div className="flex justify-between">
              <span>🏨 Hotel Stay ({hotelNights === 0 ? 'Day trip — 0 nights' : `${hotelNights} ${hotelNights === 1 ? 'night' : 'nights'}`}):</span>
              <span className="font-black text-white">{curr.symbol} {Math.round(totalHotel * curr.rate).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>🍲 Meals & Dining ({days} {days === 1 ? 'day' : 'days'}):</span>
              <span className="font-black text-white">{curr.symbol} {Math.round(totalFood * curr.rate).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>🚕 Local Cabs & Transit:</span>
              <span className="font-black text-white">{curr.symbol} {Math.round(totalTransport * curr.rate).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>🎟️ Sightseeing & Landmark Tickets:</span>
              <span className="font-black text-white">{curr.symbol} {Math.round(totalTickets * curr.rate).toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-white/10 text-[11px] font-bold text-sky-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cartoon-yellow shrink-0" />
            <span>Cost index adjusts automatically for {city} rates ({multiplier}× base).</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
