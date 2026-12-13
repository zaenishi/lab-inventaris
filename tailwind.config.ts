import type { Config } from 'tailwindcss';
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { paper: v('paper'), panel: v('panel'), ink: v('ink'), soft: v('soft'), edge: v('edge'), accent: v('accent'), onaccent: v('onaccent'), side: v('side'), onside: v('onside'), good: v('good'), warn: v('warn'), danger: v('danger') },
      fontFamily: { display: ['var(--font-display)', 'sans-serif'], body: ['var(--font-body)', 'sans-serif'], mono: ['var(--font-mono)', 'monospace'] },
      borderRadius: { card: '10px' },
    },
  },
  plugins: [],
} satisfies Config;
