import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}', '../_kit/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: 'var(--bg)',
        paper: 'var(--surface)',
        ink: 'var(--ink)',
        coral: 'var(--accent)',
        'coral-ink': '#b73a21',
        'coral-tint': '#fde6dd',
        'coral-light': '#ff9d84',
        sky: 'var(--accent-2)',
        'sky-ink': '#2a6b8f',
        'sky-tint': '#e1eff6',
        line: '#e4d6c4',
      },
      fontFamily: { display: ['var(--font-display)'], body: ['var(--font-body)'], mono: ['var(--font-mono)'] },
    },
  },
  plugins: [],
} satisfies Config;
