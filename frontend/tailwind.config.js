/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        g: {
          25:  '#f6fef9',
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        ink: {
          DEFAULT: '#0f1f0f',
          light:   '#1a2e1a',
          muted:   '#4a6741',
          subtle:  '#7a9e76',
          faint:   '#b8d4b4',
        },
        surface: {
          DEFAULT: '#ffffff',
          soft:    '#f6fef9',
          muted:   '#eef8f0',
          border:  '#d4edda',
          divider: '#e8f5eb',
        },
      },
      fontFamily: {
        sans:    ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Syne', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'sm':     '0 1px 3px rgba(22,163,74,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'md':     '0 4px 12px rgba(22,163,74,0.10), 0 2px 4px rgba(0,0,0,0.04)',
        'lg':     '0 8px 30px rgba(22,163,74,0.12), 0 4px 8px rgba(0,0,0,0.05)',
        'xl':     '0 20px 60px rgba(22,163,74,0.15), 0 8px 20px rgba(0,0,0,0.06)',
        'glow':   '0 0 30px rgba(34,197,94,0.25)',
        'glow-lg':'0 0 60px rgba(34,197,94,0.20)',
        'inner-g':'inset 0 1px 3px rgba(22,163,74,0.12)',
        'card':   '0 2px 8px rgba(15,31,15,0.06), 0 0 0 1px rgba(22,163,74,0.08)',
        'card-hover': '0 8px 24px rgba(15,31,15,0.10), 0 0 0 1px rgba(22,163,74,0.15)',
      },
      backgroundImage: {
        'hero-mesh': `
          radial-gradient(ellipse at 20% 50%, rgba(34,197,94,0.15) 0%, transparent 60%),
          radial-gradient(ellipse at 80% 20%, rgba(74,222,128,0.10) 0%, transparent 50%),
          radial-gradient(ellipse at 60% 80%, rgba(22,163,74,0.08) 0%, transparent 50%)
        `,
        'card-shine': 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 50%)',
        'green-gradient': 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
        'green-gradient-light': 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
        'sidebar-grad': 'linear-gradient(180deg, #0f1f0f 0%, #1a2e1a 100%)',
        'dot-pattern': "radial-gradient(circle, rgba(22,163,74,0.15) 1px, transparent 1px)",
      },
      backgroundSize: {
        'dot': '24px 24px',
      },
      animation: {
        'float':      'float 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
        'slide-in':   'slideIn 0.4s cubic-bezier(0.16,1,0.3,1)',
        'fade-up':    'fadeUp 0.35s cubic-bezier(0.16,1,0.3,1)',
        'scale-in':   'scaleIn 0.2s cubic-bezier(0.16,1,0.3,1)',
        'shimmer':    'shimmer 2s infinite',
        'spin-slow':  'spin 8s linear infinite',
        'draw':       'draw 1s ease forwards',
      },
      keyframes: {
        float:       { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-12px)' } },
        'pulse-soft':{ '0%,100%': { opacity: '0.6' }, '50%': { opacity: '1' } },
        slideIn:     { from: { transform: 'translateX(-12px)', opacity: '0' }, to: { transform: 'translateX(0)', opacity: '1' } },
        fadeUp:      { from: { transform: 'translateY(16px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        scaleIn:     { from: { transform: 'scale(0.95)', opacity: '0' }, to: { transform: 'scale(1)', opacity: '1' } },
        shimmer:     { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        draw:        { from: { strokeDashoffset: '100' }, to: { strokeDashoffset: '0' } },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
};
