/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      animation: {
        marquee: 'marquee 30s linear infinite',
        'fade-in': 'fadeIn 0.45s cubic-bezier(.22,1,.36,1)',
        'slide-up': 'slideUp 0.5s cubic-bezier(.22,1,.36,1)',
        sway: 'sway 5.5s ease-in-out infinite',
        'sway-slow': 'sway 7.5s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        shine: 'shine 3.6s ease-in-out infinite',
        'pop-in': 'popIn 0.4s cubic-bezier(.2,.9,.3,1.2) both',
        'reveal-up': 'revealUp 0.65s cubic-bezier(.22,1,.36,1) both',
        'pulse-ring': 'pulseRing 2.6s ease-out infinite',
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0%)' }, '100%': { transform: 'translateX(-33.333%)' } },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        sway: { '0%,100%': { transform: 'rotate(var(--tilt, 0deg)) translateY(0)' }, '50%': { transform: 'rotate(calc(var(--tilt, 0deg) + 1.2deg)) translateY(2px)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        shine: { '0%': { transform: 'translateX(-120%) skewX(-18deg)' }, '60%,100%': { transform: 'translateX(220%) skewX(-18deg)' } },
        popIn: { '0%': { opacity: '0', transform: 'scale(.88)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        revealUp: { '0%': { opacity: '0', transform: 'translateY(22px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgba(135,28,69,.26)' }, '100%': { boxShadow: '0 0 0 12px rgba(135,28,69,0)' } },
      },
      colors: {
        // ZIA TRENDS Phase 01 Global Color System
        zia: {
          white: '#FFFFFF',
          surface: '#FFFFFF',
          maroon: '#871C45',
          'maroon-hover': '#681332',
          'maroon-light': '#F8EDF1',
          gold: '#D5A64A',
          'gold-light': '#F1D79B',
          'gold-dark': '#AE7C28',
          'gold-tint': '#FBF6EA',
          ink: '#292329',
          secondary: '#777078',
          muted: '#A19AA0',
          border: '#EDE7E8',
          divider: '#F1ECEE',
          'table-head': '#FAF8F9',
          'input-border': '#E7DEE2',
          success: '#27845A',
          error: '#C03945',
          warning: '#B7791F',
        },
        maroon: { DEFAULT: '#871C45', deep: '#681332', soft: '#9E2955', light: '#F8EDF1' },
        gold: { DEFAULT: '#D5A64A', light: '#F1D79B', deep: '#AE7C28', tint: '#FBF6EA' },
        brand: {
          ivory: '#FFFFFF',
          white: '#FFFFFF',
          blush: '#F1D79B',
          rose: '#871C45',
          rosedark: '#681332',
          navy: '#871C45',
          navylight: '#9E2955',
          ink: '#292329',
          muted: '#777078',
          border: '#EDE7E8',
          softpink: '#F8EDF1',
          gold: '#D5A64A',
          golddark: '#AE7C28',

          // Compatibility aliases
          teal: '#871C45',
          tealdark: '#681332',
          cream: '#FFFFFF',
          sand: '#EDE7E8',
          sandlight: '#FAF8F9',
          magenta: '#871C45',
          pink: '#F1D79B',
          green: '#27845A',
          deepgreen: '#292329',
        }
      },
      fontFamily: {
        display: ['var(--font-body)', 'Outfit', '-apple-system', 'Segoe UI', 'sans-serif'],
        heading: ['var(--font-body)', 'Outfit', '-apple-system', 'Segoe UI', 'sans-serif'],
        body: ['var(--font-body)', 'Outfit', '-apple-system', 'Segoe UI', 'sans-serif'],
        sans: ['var(--font-body)', 'Outfit', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['var(--font-body)', 'Outfit', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(213,166,74,.45), 0 10px 26px -10px rgba(41,35,41,0.08)',
        hanger: '0 6px 20px -10px rgba(41,35,41,0.06)',
        boutique: '0 8px 24px -10px rgba(41,35,41,0.06)',
        soft: '0 6px 22px rgba(41,35,41,0.04)',
        card: '0 4px 18px rgba(41,35,41,0.04)',
        luxury: '0 12px 32px -14px rgba(135,28,69,0.1)',
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '18px',
        pill: '999px',
        boutique: '10px',
        card: '12px',
        xl2: '18px',
      }
    }
  },
  plugins: []
};
