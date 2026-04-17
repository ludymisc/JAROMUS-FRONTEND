/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palet terinspirasi sawah & tanah Jawa
        jawa: {
          50:  '#f0f9f4',
          100: '#dcf0e6',
          200: '#bbe0ce',
          300: '#8bc9ae',
          400: '#56ab87',
          500: '#318e6a',
          600: '#227256',
          700: '#1c5c46',
          800: '#194939',
          900: '#163d30',
          950: '#0d1f16',
        },
        soil: {
          100: '#f5ede0',
          200: '#e8d5b7',
          300: '#d4ae80',
          400: '#b8854a',
          500: '#9a6a32',
          600: '#7d5228',
        },
        padi: '#e8c84a',  // emas padi
        langit: '#7ec8d4', // langit sawah
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"Source Sans 3"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-up':    'fadeUp 0.4s ease forwards',
        'fade-in':    'fadeIn 0.3s ease forwards',
        'pulse-soft': 'pulseSoft 1.8s ease-in-out infinite',
        'typing':     'typing 1.2s steps(3) infinite',
      },
      keyframes: {
        fadeUp:  { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        pulseSoft: { '0%,100%': { opacity: 0.4 }, '50%': { opacity: 1 } },
        typing:  { '0%,100%': { opacity: 0.3 }, '50%': { opacity: 1 } },
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
      }
    }
  },
  plugins: []
}
