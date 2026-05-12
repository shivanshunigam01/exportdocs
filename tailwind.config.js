/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b1020',
        surface: '#121933',
        surface2: '#1a2347',
        border: '#2a345f',
        primary: '#6366f1',
        primaryGlow: '#818cf8',
        accent: '#06b6d4',
        success: '#10b981',
        danger: '#ef4444',
        warning: '#f59e0b',
        muted: '#94a3b8',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: {
        glow: '0 10px 40px -10px rgba(99,102,241,0.5)',
        card: '0 8px 30px rgba(0,0,0,0.25)',
      },
      backgroundImage: {
        'grad-primary': 'linear-gradient(135deg,#6366f1 0%,#06b6d4 100%)',
        'grad-dark': 'linear-gradient(180deg,#0b1020 0%,#121933 100%)',
      },
    },
  },
  plugins: [],
};
