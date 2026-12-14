import { useEffect, useState } from 'react';
import { Volume2, Sparkles, Smile } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const LINGOS = {
  mumbai: {
    language: 'Bambaiya Hindi & Marathi 🗣️',
    phrases: [
      { phrase: 'Bhaiya, kitna hua?', translation: 'Brother, how much is the fare?', context: 'Talking to Auto / Taxi drivers' },
      { phrase: 'Ek cutting chai dena', translation: 'Give me half a cup of strong tea', context: 'Ordering tea at tea stalls ☕' },
      { phrase: 'Bas kya boss!', translation: 'That’s awesome / Stop it now!', context: 'Casual friendly expression' },
      { phrase: 'Kidhar jaane ka hai?', translation: 'Where do you want to go?', context: 'Cab driver question' }
    ]
  },
  delhi: {
    language: 'Dilliwali Hindi & Punjabi Blend 🗣️',
    phrases: [
      { phrase: 'Bhaiya, meter se chaloge?', translation: 'Will you go by meter?', context: 'Asking auto drivers' },
      { phrase: 'Sahi sahi lagao, bhaiya!', translation: 'Give me a fair price!', context: 'Bargaining at Chandni Chowk 🛍️' },
      { phrase: 'Kya haal hai, veerji?', translation: 'How are you, brother?', context: 'Friendly greeting' },
      { phrase: 'Metro station kidhar hai?', translation: 'Where is the metro station?', context: 'Asking for directions 🚆' }
    ]
  },
  jaipur: {
    language: 'Rajasthani & Hindi 🗣️',
    phrases: [
      { phrase: 'Khamma Ghani!', translation: 'Traditional royal Rajasthani greeting', context: 'Saying Hello / Welcome 🙏' },
      { phrase: 'Ghani Khamma!', translation: 'Warm reply to Khamma Ghani', context: 'Polite response' },
      { phrase: 'Hawa Mahal kidhar hai?', translation: 'Where is Hawa Mahal?', context: 'Asking directions' },
      { phrase: 'Ek thali laga do ji', translation: 'Please serve a traditional platter', context: 'Local Rajasthani eateries 🍛' }
    ]
  },
  udaipur: {
    language: 'Mewari & Hindi 🗣️',
    phrases: [
      { phrase: 'Khamma Ghani Hukum!', translation: 'Respectful hello in Udaipur', context: 'Greeting hosts & shopkeepers' },
      { phrase: 'Pichola Lake kidhar hai?', translation: 'Which way to Lake Pichola?', context: 'Walking through Old City' },
      { phrase: 'Boat ticket kitne ka hai?', translation: 'How much is the boat ride?', context: 'At lake piers ⛵' }
    ]
  },
  goa: {
    language: 'Konkani & Hindi 🏖️',
    phrases: [
      { phrase: 'Dev boro dis dium!', translation: 'May God give you a good day!', context: 'Friendly morning greeting' },
      { phrase: 'Kitem khobor?', translation: 'What’s the news / How are you?', context: 'Casual chat with locals' },
      { phrase: 'Scooter rent kitlem?', translation: 'How much to rent a scooter?', context: 'Renting two-wheelers 🛵' }
    ]
  },
  paris: {
    language: 'French 🇫🇷',
    phrases: [
      { phrase: 'Bonjour, s’il vous plaît!', translation: 'Hello, please!', context: 'Polite cafe & shop greeting' },
      { phrase: 'Merci beaucoup!', translation: 'Thank you very much!', context: 'Expressing gratitude' },
      { phrase: 'L’addition, s’il vous plaît', translation: 'The bill, please', context: 'At restaurants 🍽️' },
      { phrase: 'Parlez-vous anglais?', translation: 'Do you speak English?', context: 'Asking politely for help' }
    ]
  },
  tokyo: {
    language: 'Japanese 🇯🇵',
    phrases: [
      { phrase: 'Sumimasen!', translation: 'Excuse me / Sorry!', context: 'Getting attention politely' },
      { phrase: 'Arigatou Gozaimasu!', translation: 'Thank you very much!', context: 'Showing respect' },
      { phrase: 'Kore wa ikura desu ka?', translation: 'How much is this?', context: 'Shopping in Shibuya / Asakusa 🛍️' },
      { phrase: 'Eki wa doko desu ka?', translation: 'Where is the train station?', context: 'Navigating transit 🚆' }
    ]
  },
  dubai: {
    language: 'Arabic & English 🇦🇪',
    phrases: [
      { phrase: 'As-salamu alaykum!', translation: 'Peace be upon you (Hello)', context: 'Respectful greeting' },
      { phrase: 'Shukran jazeelan!', translation: 'Thank you very much!', context: 'Expressing gratitude' },
      { phrase: 'Kam hatha?', translation: 'How much is this?', context: 'Shopping at Spice & Gold Souks 🛍️' }
    ]
  },
  rome: {
    language: 'Italian 🇮🇹',
    phrases: [
      { phrase: 'Buongiorno!', translation: 'Good morning / Good day!', context: 'Entering cafes and shops' },
      { phrase: 'Grazie mille!', translation: 'Thanks a million!', context: 'Expressing thanks' },
      { phrase: 'Il conto, per favore', translation: 'The bill, please', context: 'After dinner at a trattoria 🍝' }
    ]
  }
};

const CITY_KEYS = Object.keys(LINGOS);

export default function LocalLingoTranslator({ currentCity = 'Mumbai' }) {
  const toast = useToast();
  const normalizedDefault = LINGOS[currentCity.toLowerCase()] ? currentCity.toLowerCase() : 'mumbai';
  const [selectedKey, setSelectedKey] = useState(normalizedDefault);

  useEffect(() => {
    const key = currentCity.toLowerCase();
    if (LINGOS[key]) {
      setSelectedKey(key);
    }
  }, [currentCity]);

  const lingoData = LINGOS[selectedKey] || LINGOS.mumbai;
  const displayCity = selectedKey.charAt(0).toUpperCase() + selectedKey.slice(1);

  const speakPhrase = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } else {
      toast.info(`Pronunciation: "${text}"`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="p-6 sm:p-8 rounded-[2.5rem] bg-[#FFFBEB] dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay text-left my-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-indigo-100 dark:border-slate-800 pb-4 mb-5">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Local Dialect Cheat Sheet 🗣️
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-black text-[#1E1B4B] dark:text-white flex items-center gap-2 mt-1">
            {displayCity} Street Lingo & Phrases <Sparkles className="h-6 w-6 text-cartoon-yellow" />
          </h3>
        </div>

        <span className="px-4 py-1.5 rounded-full bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-sm">
          {lingoData.language}
        </span>
      </div>

      {/* City Dialect Selector */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {CITY_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedKey(key)}
            className={`cartoon-btn px-3 py-1 rounded-full font-display text-xs font-black border-2 border-[#1E1B4B] capitalize ${
              selectedKey === key
                ? 'bg-cartoon-yellow text-[#1E1B4B] shadow-clayYellow'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {lingoData.phrases.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-3 border-[#1E1B4B] shadow-soft flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-black text-base text-[#1E1B4B] dark:text-white">
                  "{item.phrase}"
                </h4>
                <button
                  type="button"
                  onClick={() => speakPhrase(item.phrase)}
                  aria-label={`Listen to pronunciation of ${item.phrase}`}
                  className="p-2 rounded-xl bg-cartoon-yellowSoft text-[#1E1B4B] border-2 border-[#1E1B4B] hover:bg-cartoon-yellow transition cartoon-btn shrink-0"
                  title="Listen Pronunciation"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs font-bold text-cartoon-pink mt-1">
                Meaning: {item.translation}
              </p>
            </div>

            <p className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Smile className="h-3 w-3 text-cartoon-blue shrink-0" /> Usage: {item.context}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
