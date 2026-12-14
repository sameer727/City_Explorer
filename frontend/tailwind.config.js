/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fredoka', 'Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          ink: '#1E1B4B',
          accent: '#FF65B2',
          accentDeep: '#E11D48',
          warm: '#FBBF24',
          bg: '#F0F5FF',
          card: '#FFFFFF',
          success: '#34D399',
          error: '#F87171'
        },
        cartoon: {
          pink: '#FF65B2',
          pinkSoft: '#FFE4F2',
          blue: '#38BDF8',
          blueSoft: '#E0F2FE',
          mint: '#34D399',
          mintSoft: '#D1FAE5',
          yellow: '#FBBF24',
          yellowSoft: '#FEF3C7',
          purple: '#A855F7',
          purpleSoft: '#F3E8FF',
          orange: '#FB923C',
          dark: '#1E1B4B',
          canvas: '#F4F7FE'
        }
      },
      boxShadow: {
        soft: '0 12px 30px rgba(30, 27, 75, 0.06)',
        clay: '0 10px 0 #1E1B4B, 0 15px 25px rgba(30, 27, 75, 0.15)',
        claySm: '0 5px 0 #1E1B4B, 0 8px 15px rgba(30, 27, 75, 0.1)',
        clayPink: '0 8px 0 #DB2777, 0 12px 20px rgba(219, 39, 119, 0.2)',
        clayBlue: '0 8px 0 #0284C7, 0 12px 20px rgba(2, 132, 199, 0.2)',
        clayYellow: '0 8px 0 #D97706, 0 12px 20px rgba(217, 119, 6, 0.2)',
        clayMint: '0 8px 0 #059669, 0 12px 20px rgba(5, 150, 105, 0.2)',
        clayPurple: '0 8px 0 #7E22CE, 0 12px 20px rgba(126, 34, 206, 0.2)',
        glow: '0 0 0 5px rgba(255, 101, 178, 0.3)'
      },
      borderRadius: {
        '4xl': '2.5rem',
        '5xl': '3rem'
      }
    }
  },
  plugins: []
};
