import { useEffect, useState } from 'react';
import { Clock, Utensils, Navigation } from 'lucide-react';

const ITINERARIES = {
  mumbai: {
    1: [
      {
        day: 1,
        title: 'South Mumbai heritage walk',
        morning: { time: '09:00 AM', spot: 'Gateway of India', activity: 'Morning sea breeze and views of the Taj Mahal Palace harbor.', tip: 'Arrive early for quieter light.' },
        afternoon: { time: '01:30 PM', spot: 'Colaba Causeway', activity: 'Browse independent stalls and historic Irani cafés.', food: 'Bun maska & cutting chai' },
        evening: { time: '06:00 PM', spot: 'Marine Drive', activity: 'Sunset promenade as the bay curves into city lights.', transport: 'Short cab ride from Fort' }
      }
    ],
    3: [
      {
        day: 1,
        title: 'Harbor heritage & sunset bay',
        morning: { time: '09:00 AM', spot: 'Gateway of India & Elephanta', activity: 'Ferry across the harbor to ancient rock-cut caves.', tip: 'Ferries run every 30 minutes.' },
        afternoon: { time: '02:00 PM', spot: 'Fort & Horniman Circle', activity: 'Colonial arcades, bookshops, and art galleries.', food: 'Coastal seafood lunch nearby' },
        evening: { time: '06:30 PM', spot: 'Marine Drive & Chowpatty', activity: 'Dusk stroll along the sea wall.', food: 'Evening pav bhaji & kulfi' }
      },
      {
        day: 2,
        title: 'Bandra neighborhoods & coast',
        morning: { time: '10:00 AM', spot: 'Bandra Fort', activity: 'Panoramic view of the Bandra–Worli Sea Link.' },
        afternoon: { time: '02:00 PM', spot: 'Pali Hill', activity: 'Quiet leafy lanes, bakeries, and specialty coffee.', food: 'Afternoon café stop' },
        evening: { time: '06:30 PM', spot: 'Carter Road & Juhu', activity: 'Walk along the Arabian Sea at golden hour.', transport: 'Easy auto or cab transfer' }
      },
      {
        day: 3,
        title: 'Gothic architecture & markets',
        morning: { time: '09:30 AM', spot: 'Chhatrapati Shivaji Terminus', activity: 'Admire the UNESCO Victorian Gothic facade.' },
        afternoon: { time: '01:30 PM', spot: 'Crawford Market', activity: 'Spices, produce, and heritage market halls.', food: 'Local street snacks in Colaba' },
        evening: { time: '06:00 PM', spot: 'Worli Sea Face', activity: 'A calm final evening overlooking the sea.', transport: 'Direct cab via Sea Link' }
      }
    ]
  },
  delhi: {
    1: [
      {
        day: 1,
        title: 'Mughal Delhi essentials',
        morning: { time: '09:00 AM', spot: 'Red Fort & Jama Masjid', activity: 'Explore Old Delhi lanes and historic courtyards.', tip: 'Morning hours are cooler.' },
        afternoon: { time: '02:00 PM', spot: 'India Gate & Kartavya Path', activity: 'Walk the tree-lined boulevard and lawns.', food: 'Chole bhature nearby' },
        evening: { time: '05:30 PM', spot: 'Qutub Minar', activity: 'Late afternoon light on the sandstone minaret.', transport: 'Yellow Line Metro' }
      }
    ]
  },
  jaipur: {
    1: [
      {
        day: 1,
        title: 'The Pink City highlights',
        morning: { time: '08:30 AM', spot: 'Hawa Mahal & City Palace', activity: 'Morning glow across the Palace of Winds and courtyards.' },
        afternoon: { time: '01:30 PM', spot: 'Jantar Mantar & Johari Bazaar', activity: 'Astronomical observatory and artisan gem markets.', food: 'Dal baati churma thali' },
        evening: { time: '05:30 PM', spot: 'Nahargarh Fort', activity: 'Wide hilltop sunset over Jaipur.', transport: 'Pre-booked cab for descent' }
      }
    ]
  }
};

const CITY_OPTIONS = ['Mumbai', 'Delhi', 'Jaipur', 'Udaipur', 'Goa', 'Paris', 'Tokyo', 'Dubai'];

const generateGenericItinerary = (cityName, dayCount) =>
  Array.from({ length: dayCount }, (_, i) => ({
    day: i + 1,
    title: `${cityName} — Day ${i + 1}`,
    morning: { time: '09:00 AM', spot: `Historic core of ${cityName}`, activity: 'Morning walking tour through primary landmarks and quiet backstreets.', tip: 'Start early for softer light.' },
    afternoon: { time: '01:30 PM', spot: `Local markets & cultural spaces`, activity: 'Browse regional crafts, galleries, and neighborhood cafés.', food: 'Traditional regional lunch' },
    evening: { time: '06:00 PM', spot: 'Sunset viewpoint', activity: 'Unwind at a waterfront promenade or hilltop overlook.', transport: 'Local transit or cab' }
  }));

export default function ItineraryGenerator({ selectedCity = 'Mumbai' }) {
  const [city, setCity] = useState(selectedCity);
  const [dayCount, setDayCount] = useState(3);

  useEffect(() => {
    setCity(selectedCity);
  }, [selectedCity]);

  const itinerary = ITINERARIES[city.toLowerCase()]?.[dayCount] || generateGenericItinerary(city, dayCount);

  return (
    <div className="rounded-[22px] border border-sand bg-white p-6 text-left shadow-soft sm:p-8 dark:border-night-border dark:bg-night-surface">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-5 dark:border-night-border">
        <div>
          <h3 className="font-display text-2xl font-normal text-ink dark:text-night-text">
            {city} day-by-day plan
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted">
            Suggested pacing across morning, afternoon, and evening
          </p>
        </div>

        <div className="flex rounded-[10px] border border-sand bg-canvas p-1 dark:border-night-border dark:bg-night-elevated">
          {[1, 3, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setDayCount(num)}
              className={`rounded-[7px] px-3.5 py-1.5 text-xs font-medium transition ${
                dayCount === num
                  ? 'bg-forest text-white'
                  : 'text-ink-muted hover:text-ink dark:text-night-muted'
              }`}
            >
              {num} {num === 1 ? 'day' : 'days'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {CITY_OPTIONS.map((c) => (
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

      <div className="mt-6 space-y-5">
        {itinerary.map((dayPlan) => (
          <div key={dayPlan.day} className="rounded-[18px] border border-sand bg-canvas/50 p-5 dark:border-night-border dark:bg-night-elevated/50">
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-full bg-forest px-3 py-1 text-xs font-medium text-white tabular-nums">
                Day {dayPlan.day}
              </span>
              <h4 className="font-display text-lg font-medium text-ink dark:text-night-text">
                {dayPlan.title}
              </h4>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                { label: 'Morning', data: dayPlan.morning },
                { label: 'Afternoon', data: dayPlan.afternoon },
                { label: 'Evening', data: dayPlan.evening }
              ].map(({ label, data }) => (
                <div key={label} className="rounded-[14px] border border-sand bg-white p-4 dark:border-night-border dark:bg-night-surface">
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted tabular-nums dark:text-night-muted">
                    <Clock className="h-3 w-3 text-clay" />
                    {label} · {data.time}
                  </p>
                  <h5 className="mt-1.5 text-sm font-semibold text-ink dark:text-night-text">
                    {data.spot}
                  </h5>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted dark:text-night-muted">
                    {data.activity}
                  </p>
                  {data.food && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-forest dark:text-sage">
                      <Utensils className="h-3 w-3" />
                      {data.food}
                    </p>
                  )}
                  {data.transport && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-ink-subtle dark:text-night-muted">
                      <Navigation className="h-3 w-3" />
                      {data.transport}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
