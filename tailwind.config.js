/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Prototype palette, promoted to semantic tokens.
        ink: '#0f172a', // page background (also html/body overscroll color)
        panel: '#1e293b',
        line: '#334155',
        fg: '#f8fafc',
        muted: '#94a3b8',
        accent: '#38bdf8',
        concept: '#10b981',
        cash: '#f59e0b',
        miss: '#ef4444',
        // Hole 1 art palette (sampled from public/Hole1.png) for HUD silhouettes.
        forest: {
          950: '#0a1710',
          900: '#0f2417',
          800: '#1d3a28',
          700: '#2f5a3f',
          500: '#5f8f6f',
          300: '#a7c7b0',
          100: '#d9ead9',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk Variable"', 'system-ui', 'sans-serif'],
        pixel: ['"Press Start 2P"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      height: {
        'hud-scene': 'var(--hud-scene-h)',
        'hud-bar': 'var(--hud-bar-h)',
        'hud-offset': 'var(--hud-offset)',
      },
      top: {
        'below-hud': 'calc(var(--hud-offset) + 1.5rem)',
      },
      keyframes: {
        spin: { to: { transform: 'rotate(360deg)' } },
        'soft-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'soft-pulse': 'soft-pulse 1s ease-in-out infinite',
        'pop-in': 'pop-in 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) both',
        'fade-in': 'fade-in 0.2s ease-out both',
      },
    },
  },
  plugins: [],
};
