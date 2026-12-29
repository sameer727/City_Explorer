/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'ui-serif', 'serif']
      },
      colors: {
        canvas: '#F6F3EA',
        forest: {
          DEFAULT: '#334C3B',
          hover: '#273B2E',
          light: '#EBF0EC',
          soft: '#DDE5DF'
        },
        sage: {
          DEFAULT: '#A8B8A0',
          light: '#E8EDE6',
          muted: '#8FA286'
        },
        mustard: {
          DEFAULT: '#E8BD60',
          light: '#FBF3DE',
          deep: '#C99B34'
        },
        clay: {
          DEFAULT: '#C77C62',
          light: '#F8ECE8',
          deep: '#A86148'
        },
        ink: {
          DEFAULT: '#26332B',
          muted: '#777D73',
          subtle: '#9AA096'
        },
        sand: {
          DEFAULT: '#E5E1D7',
          strong: '#D5CFC1',
          soft: '#EFECE3'
        },
        night: {
          bg: '#141915',
          surface: '#1C231D',
          elevated: '#242C25',
          border: '#2F3A31',
          text: '#F2EFE6',
          muted: '#9FA89C'
        },
        // Backward-compatible aliases mapped to editorial tokens
        brand: {
          ink: '#26332B',
          accent: '#334C3B',
          accentDeep: '#273B2E',
          warm: '#E8BD60',
          bg: '#F6F3EA',
          card: '#FFFFFF',
          success: '#334C3B',
          error: '#B55342'
        }
      },
      boxShadow: {
        soft: '0 2px 12px rgba(38, 51, 43, 0.05)',
        card: '0 4px 20px rgba(38, 51, 43, 0.06)',
        elevated: '0 12px 32px rgba(38, 51, 43, 0.10)',
        marker: '0 6px 18px rgba(38, 51, 43, 0.24)'
      },
      borderRadius: {
        card: '20px',
        btn: '12px'
      }
    }
  },
  plugins: []
};
