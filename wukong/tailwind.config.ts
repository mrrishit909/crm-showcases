import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}', '../_kit/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#101820',
        surface: '#18232e',
        raise: '#1f2e3c',
        line: '#33475a',
        ink: '#eef2f6',
        muted: '#a9b7c5',
        amber: '#f2b705',
        mint: '#4cc9a7',
        coral: '#ff8f7e',
      },
      fontFamily: { display: ['var(--font-display)'], body: ['var(--font-body)'], mono: ['var(--font-mono)'] },
    },
  },
  plugins: [],
} satisfies Config;
