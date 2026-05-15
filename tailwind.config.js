/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand — electric violet
        brand: {
          50:  '#f0f0ff',
          100: '#e2e1ff',
          200: '#cac8ff',
          300: '#a9a4ff',
          400: '#8b7bff',
          500: '#7c5bf6',
          600: '#6d3feb',
          700: '#5c2ed0',
          800: '#4c27aa',
          900: '#3f2388',
        },
        // Teal — throughput, success
        teal: {
          400: '#22d3c8',
          500: '#14b8a6',
          600: '#0d9488',
        },
        // Amber — warnings, latency spikes
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Rose — errors, critical
        rose: {
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
        },
        // Sky — sentiment, informational
        sky: {
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        // Emerald — healthy states
        emerald: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        // Surface neutrals — dark mode
        surface: {
          950: '#080b12',
          900: '#0d1117',
          850: '#111827',
          800: '#161d2e',
          700: '#1e2a40',
          600: '#253047',
          500: '#374151',
          400: '#4b5563',
          300: '#6b7280',
          200: '#9ca3af',
          100: '#d1d5db',
          50:  '#f9fafb',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'count-up': 'countUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 4px 16px 0 rgb(0 0 0 / 0.15)',
        'glow-brand': '0 0 20px rgb(124 91 246 / 0.3)',
        'glow-teal': '0 0 20px rgb(20 184 166 / 0.3)',
        'glow-rose': '0 0 20px rgb(244 63 94 / 0.3)',
      },
    },
  },
  plugins: [],
}
