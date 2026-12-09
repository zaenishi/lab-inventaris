import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { moss: '#2F4A2B', mossdeep: '#16240F', spore: '#E8EDDA', sporelight: '#F5F8EC', bracket: '#7A5230', lime: '#B8F03C', amber: '#E9A23B' },
      fontFamily: { display: ['var(--font-display)', 'serif'], body: ['var(--font-body)', 'sans-serif'] },
      borderRadius: { cap: '18px' },
    },
  },
  plugins: [],
} satisfies Config;
