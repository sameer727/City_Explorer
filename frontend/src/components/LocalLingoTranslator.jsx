import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const LINGOS = {
  mumbai: {
    language: 'Bambaiya Hindi & Marathi',
    phrases: [
      { phrase: 'Bhaiya, kitna hua?', translation: 'How much is the fare?', context: 'Auto or taxi rides' },
      { phrase: 'Ek cutting chai dena', translation: 'Half a cup of strong chai, please', context: 'Tea stalls' },
      { phrase: 'Bas kya boss!', translation: 'That is great / take it easy', context: 'Casual greeting' },
      { phrase: 'Kidhar jaane ka hai?', translation: 'Where are you headed?', context: 'Driver question' }
    ]
  },
  delhi: {
    language: 'Hindi & Punjabi blend',
    phrases: [
      { phrase: 'Bhaiya, meter se chaloge?', translation: 'Will you go by the meter?', context: 'Auto-rickshaws' },
      { phrase: 'Sahi sahi lagao, bhaiya', translation: 'Please offer a fair price', context: 'Old Delhi markets' },
      { phrase: 'Metro station kidhar hai?', translation: 'Where is the metro station?', context: 'Directions' }
    ]
  },
  jaipur: {
    language: 'Rajasthani & Hindi',
    phrases: [
      { phrase: 'Khamma Ghani', translation: 'Traditional royal welcome', context: 'Greeting' },
      { phrase: 'Ghani Khamma', translation: 'Polite response to Khamma Ghani', context: 'Reply' },
      { phrase: 'Hawa Mahal kidhar hai?', translation: 'Where is Hawa Mahal?', context: 'Directions' }
    ]
  },
  goa: {
    language: 'Konkani & Hindi',
    phrases: [
      { phrase: 'Dev boro dis dium', translation: 'Have a good day', context: 'Morning greeting' },
      { phrase: 'Kitem khobor?', translation: 'How are you?', context: 'Casual chat' }
    ]
  },
  paris: {
    language: 'French',
    phrases: [
      { phrase: "Bonjour, s'il vous plaît", translation: 'Hello, please', context: 'Cafés & shops' },
      { phrase: 'Merci beaucoup', translation: 'Thank you very much', context: 'Gratitude' },
      { phrase: "L'addition, s'il vous plaît", translation: 'The bill, please', context: 'Restaurants' }
    ]
  },
  tokyo: {
    language: 'Japanese',
    phrases: [
      { phrase: 'Sumimasen', translation: 'Excuse me / sorry', context: 'Polite attention' },
      { phrase: 'Arigatou gozaimasu', translation: 'Thank you very much', context: 'Gratitude' },
      { phrase: 'Kore wa ikura desu ka?', translation: 'How much is this?', context: 'Shopping' }
    ]
  }
};

export default function LocalLingoTranslator({ currentCity = 'Mumbai' }) {
  const toast = useToast();
  const normalized = LINGOS[currentCity.toLowerCase()] ? currentCity.toLowerCase() : 'mumbai';
  const [selectedKey, setSelectedKey] = useState(normalized);

  useEffect(() => {
    const key = currentCity.toLowerCase();
    if (LINGOS[key]) setSelectedKey(key);
  }, [currentCity]);

  const data = LINGOS[selectedKey];

  const speakPhrase = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } else {
      toast.info(`Pronunciation: "${text}"`);
    }
  };

  return (
    <div className="rounded-[22px] border border-sand bg-white p-6 text-left shadow-soft sm:p-8 dark:border-night-border dark:bg-night-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-5 dark:border-night-border">
        <div>
          <h3 className="font-display text-2xl font-normal capitalize text-ink dark:text-night-text">
            {selectedKey} phrasebook
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted">{data.language}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {Object.keys(LINGOS).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedKey(key)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
              selectedKey === key
                ? 'bg-forest text-white'
                : 'border border-sand bg-canvas text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-elevated dark:text-night-muted'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {data.phrases.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between rounded-[16px] border border-sand bg-canvas/50 p-4 dark:border-night-border dark:bg-night-elevated/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-medium text-ink dark:text-night-text">
                  “{item.phrase}”
                </p>
                <p className="mt-1 text-xs text-ink-muted dark:text-night-muted">
                  {item.translation}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakPhrase(item.phrase)}
                aria-label={`Listen to ${item.phrase}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-sand bg-white text-forest transition hover:bg-forest-light dark:border-night-border dark:bg-night-surface dark:text-sage"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 border-t border-sand/60 pt-2 text-[11px] text-ink-subtle dark:border-night-border dark:text-night-muted">
              Best used for: {item.context}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
