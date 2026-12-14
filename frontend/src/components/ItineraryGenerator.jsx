import { useEffect, useState } from 'react';
import { Clock, Utensils, Sparkles, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

const ITINERARIES = {
  mumbai: {
    1: [
      {
        day: 1,
        title: 'South Mumbai Heritage Express 🏛️',
        morning: { time: '09:00 AM', spot: 'Gateway of India', activity: 'Morning sea breeze & boat view of Taj Mahal Palace.', tip: 'Grab fresh Cutting Chai nearby!' },
        afternoon: { time: '01:30 PM', spot: 'Colaba Causeway', activity: 'Street shopping & lunch at iconic Cafe Leopold.', food: 'Try Bun Maska & Irani Chai ☕' },
        evening: { time: '06:00 PM', spot: 'Marine Drive Sunset', activity: 'Relax on the Queen’s Necklace boulevard as city lights turn on.', transport: '10 min taxi ride from Fort' }
      }
    ],
    3: [
      {
        day: 1,
        title: 'Heritage & Sunset Promenade 🌊',
        morning: { time: '09:00 AM', spot: 'Gateway of India & Elephanta Caves', activity: 'Take the ferry to ancient rock-cut cave temples.', tip: 'Ferry departs every 30 mins' },
        afternoon: { time: '02:00 PM', spot: 'Fort & Horniman Circle', activity: 'Colonial architectural walk & art gallery tour.', food: 'Seafood lunch at Mahesh Lunch Home 🦐' },
        evening: { time: '06:30 PM', spot: 'Marine Drive & Girgaon Chowpatty', activity: 'Sunset stroll & famous Mumbai street food.', food: 'Pav Bhaji & Kulfi at Chowpatty 🍦' }
      },
      {
        day: 2,
        title: 'Bollywood & Coastal Vibe 🎬',
        morning: { time: '10:00 AM', spot: 'Siddhivinayak Temple & Bandra Fort', activity: 'Spiritual visit followed by panoramic views of Bandra-Worli Sea Link.', tip: 'Great photo spot!' },
        afternoon: { time: '02:00 PM', spot: 'Bandra Pali Hill', activity: 'Trendy cafe hopping & neighborhood walk.', food: 'Burgers & specialty coffee in Pali Hill' },
        evening: { time: '07:00 PM', spot: 'Juhu Beach Night Market', activity: 'Lively beach atmosphere & evening ocean stroll.', food: 'Pani Puri & Bhel Puri by the waves 🌊' }
      },
      {
        day: 3,
        title: 'Markets & Cultural Exploration 🛍️',
        morning: { time: '09:30 AM', spot: 'Chhatrapati Shivaji Terminus (CST)', activity: 'UNESCO Gothic heritage architecture walk.', tip: 'Best light for photography in early morning' },
        afternoon: { time: '01:30 PM', spot: 'Crawford Market & Mangaldas Market', activity: 'Spices, perfumes, textiles, and local souvenirs.', food: 'Bademiya Kebabs in Colaba 🍢' },
        evening: { time: '06:00 PM', spot: 'Worli Sea Face Walk', activity: 'Wind down your trip with stunning sea views.', transport: 'Easy cab ride via Sea Link' }
      }
    ]
  },
  delhi: {
    1: [
      {
        day: 1,
        title: 'Mughal Heritage & Capital Landmarks 🏰',
        morning: { time: '09:00 AM', spot: 'Red Fort & Jama Masjid', activity: 'Explore Mughal grandeur & rickshaw ride in Old Delhi.', tip: 'Best street food in Chandni Chowk' },
        afternoon: { time: '02:00 PM', spot: 'India Gate & Kartavya Path', activity: 'Walk around national monuments and lush lawns.', food: 'Chole Bhature at Haldiram’s 🍛' },
        evening: { time: '06:00 PM', spot: 'Qutub Minar Complex', activity: 'Witness sunset over the 73m victory minaret.', transport: 'Take Yellow Line Metro straight to Qutub Minar' }
      }
    ],
    3: [
      {
        day: 1,
        title: 'Old Delhi Heritage & Spice Trails 🕌',
        morning: { time: '09:00 AM', spot: 'Jama Masjid & Chandni Chowk', activity: 'Grand mosque & heritage rickshaw trail.', food: 'Paranthe Wali Gali breakfasts 🥞' },
        afternoon: { time: '01:30 PM', spot: 'Red Fort', activity: 'Immerse in Mughal royal museum galleries.', tip: 'Audio guide available at entrance' },
        evening: { time: '06:00 PM', spot: 'Connaught Place (CP)', activity: 'Circular Georgian arcade shopping & dining.', food: 'Butter Chicken in CP 🍗' }
      },
      {
        day: 2,
        title: 'Monuments & Botanical Gardens 🌿',
        morning: { time: '09:30 AM', spot: 'Humayun’s Tomb', activity: 'Inspiration behind Taj Mahal in serene gardens.', tip: 'UNESCO Heritage Site' },
        afternoon: { time: '01:00 PM', spot: 'Lodhi Gardens & Lodhi Art District', activity: 'Street art mural walk & lush park picnic.', food: 'Cafe Lota at Crafts Museum ☕' },
        evening: { time: '06:00 PM', spot: 'Lotus Temple', activity: 'Bahá\'í Temple meditation in Lotus flower dome.', transport: 'Violet Line Metro station nearby' }
      },
      {
        day: 3,
        title: 'Spiritual Wonders & Souvenirs 🛍️',
        morning: { time: '10:00 AM', spot: 'Akshardham Temple', activity: 'Majestic carved sandstone temple & water show.', tip: 'No phones/electronic devices allowed inside' },
        afternoon: { time: '03:00 PM', spot: 'Dilli Haat INA', activity: 'Open-air craft bazaar & pan-Indian food stalls.', food: 'Momos & Fruit Beer at Sikkim Stall 🥟' },
        evening: { time: '07:30 PM', spot: 'Hauz Khas Village', activity: 'Historic fort ruins overlooking lake with vibrant nightlife.', transport: 'Short auto ride from Green Park' }
      }
    ]
  },
  jaipur: {
    1: [
      {
        day: 1,
        title: 'Royal Pink City Express 👑',
        morning: { time: '08:30 AM', spot: 'Hawa Mahal & City Palace', activity: 'Morning sunlight on the Palace of Winds followed by royal courtyards.', tip: 'Visit Hawa Mahal right at opening!' },
        afternoon: { time: '01:30 PM', spot: 'Jantar Mantar & Johari Bazaar', activity: 'UNESCO astronomical observatory & gem market stroll.', food: 'Dal Baati Churma thali 🍛' },
        evening: { time: '05:30 PM', spot: 'Nahargarh Fort Sunset', activity: 'Panoramic view over all of Pink City at dusk.', transport: 'Pre-booked cab recommended for return down the hill' }
      }
    ]
  },
  paris: {
    1: [
      {
        day: 1,
        title: 'Classic Seine & Eiffel Highlights 🗼',
        morning: { time: '09:00 AM', spot: 'Louvre Museum & Tuileries Garden', activity: 'Explore masterpieces and stroll along the Seine riverbanks.', tip: 'Book timed Louvre entry tickets in advance' },
        afternoon: { time: '01:30 PM', spot: 'Île de la Cité & Le Marais', activity: 'Artisan bakeries, boutiques, and historic squares.', food: 'Fresh croissant & café crème ☕' },
        evening: { time: '07:00 PM', spot: 'Eiffel Tower & Trocadéro', activity: 'Watch the sparkling tower light show every hour after dusk.', transport: 'Metro Line 6 or 9 to Trocadéro' }
      }
    ]
  }
};

const CITY_OPTIONS = ['Mumbai', 'Delhi', 'Jaipur', 'Udaipur', 'Goa', 'Paris', 'Tokyo', 'Dubai'];

const generateGenericItinerary = (cityName, dayCount) => {
  const days = [];
  for (let i = 1; i <= dayCount; i++) {
    days.push({
      day: i,
      title: `${cityName} Exploration - Day ${i} 🗺️`,
      morning: { time: '09:00 AM', spot: `Historic Quarter of ${cityName}`, activity: 'Morning landmark walking tour & photo stops.', tip: 'Arrive early to skip queues' },
      afternoon: { time: '01:30 PM', spot: `${cityName} Local Bazaar & Museum`, activity: 'Explore local crafts, galleries, and regional cuisine.', food: `Authentic regional platter & local dessert 🍨` },
      evening: { time: '06:00 PM', spot: `Scenic Sunset Viewpoint`, activity: 'Unwind with panoramic city views and evening promenade.', transport: 'Metro or local cabs readily available' }
    });
  }
  return days;
};

export default function ItineraryGenerator({ selectedCity = 'Mumbai' }) {
  const [city, setCity] = useState(selectedCity);
  const [dayCount, setDayCount] = useState(3);

  useEffect(() => {
    setCity(selectedCity);
  }, [selectedCity]);

  const cityKey = city.toLowerCase();
  const itinerary = ITINERARIES[cityKey]?.[dayCount] || generateGenericItinerary(city, dayCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="p-6 sm:p-8 rounded-[2.5rem] bg-[#F0F9FF] dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay text-left my-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-indigo-100 dark:border-slate-800 pb-4 mb-5">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-cartoon-blue">
            Instant AI Trip Planner 🧭
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-black text-[#1E1B4B] dark:text-white flex items-center gap-2 mt-1">
            {city} Day-By-Day Itinerary <Sparkles className="h-6 w-6 text-cartoon-yellow" />
          </h3>
        </div>

        {/* Days Selector */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-full border-2 border-[#1E1B4B]">
          {[1, 3, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setDayCount(num)}
              className={`px-4 py-1.5 rounded-full font-display text-xs font-black transition cartoon-btn ${
                dayCount === num
                  ? 'bg-cartoon-pink text-white shadow-clayPink border-2 border-[#1E1B4B]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#1E1B4B]'
              }`}
            >
              {num} {num === 1 ? 'Day' : 'Days'}
            </button>
          ))}
        </div>
      </div>

      {/* City Selector Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-black text-slate-500 dark:text-slate-400 mr-1">City:</span>
        {CITY_OPTIONS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCity(c)}
            className={`cartoon-btn px-3 py-1 rounded-full font-display text-xs font-black border-2 border-[#1E1B4B] ${
              city.toLowerCase() === c.toLowerCase()
                ? 'bg-cartoon-blue text-white shadow-clayBlue'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Itinerary Timeline Days */}
      <div className="space-y-6">
        {itinerary.map((dayPlan) => (
          <div key={dayPlan.day} className="p-5 sm:p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-3 border-[#1E1B4B] shadow-soft">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1.5 rounded-2xl bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-sm tabular-nums">
                Day {dayPlan.day}
              </span>
              <h4 className="font-display text-lg font-black text-[#1E1B4B] dark:text-white">
                {dayPlan.title}
              </h4>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Morning */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border-2 border-[#1E1B4B]">
                <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-300 flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" /> Morning · {dayPlan.morning.time}
                </span>
                <h5 className="font-display font-black text-sm text-[#1E1B4B] dark:text-white mt-1">
                  {dayPlan.morning.spot}
                </h5>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                  {dayPlan.morning.activity}
                </p>
                {dayPlan.morning.tip && (
                  <p className="text-[10px] font-bold text-cartoon-pink mt-2">
                    💡 {dayPlan.morning.tip}
                  </p>
                )}
              </div>

              {/* Afternoon */}
              <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/20 border-2 border-[#1E1B4B]">
                <span className="text-[10px] font-black uppercase text-sky-800 dark:text-sky-300 flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" /> Afternoon · {dayPlan.afternoon.time}
                </span>
                <h5 className="font-display font-black text-sm text-[#1E1B4B] dark:text-white mt-1">
                  {dayPlan.afternoon.spot}
                </h5>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                  {dayPlan.afternoon.activity}
                </p>
                {dayPlan.afternoon.food && (
                  <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mt-2 flex items-center gap-1">
                    <Utensils className="h-3 w-3 shrink-0" /> {dayPlan.afternoon.food}
                  </p>
                )}
              </div>

              {/* Evening */}
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border-2 border-[#1E1B4B]">
                <span className="text-[10px] font-black uppercase text-indigo-800 dark:text-indigo-300 flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" /> Evening · {dayPlan.evening.time}
                </span>
                <h5 className="font-display font-black text-sm text-[#1E1B4B] dark:text-white mt-1">
                  {dayPlan.evening.spot}
                </h5>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                  {dayPlan.evening.activity}
                </p>
                {dayPlan.evening.transport && (
                  <p className="text-[10px] font-bold text-cartoon-purple mt-2 flex items-center gap-1">
                    <Navigation className="h-3 w-3 shrink-0" /> {dayPlan.evening.transport}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
