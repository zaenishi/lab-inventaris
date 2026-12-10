import type { Config } from 'tailwindcss';
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { paper: v('paper'), panel: v('panel'), ink: v('ink'), soft: v('soft'), edge: v('edge'), leaf: v('leaf'), onleaf: v('onleaf'), lime: v('lime'), onlime: v('onlime'), bark: v('bark'), cap: v('cap'), shade: v('shade') },
      fontFamily: { display: ['var(--font-display)', 'serif'], body: ['var(--font-body)', 'sans-serif'] },
      borderRadius: { cap: '18px' },
    },
  },
  plugins: [],
} satisfies Config;
