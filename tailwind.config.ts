import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--color-background) / <alpha-value>)',
        foreground: 'rgb(var(--color-foreground) / <alpha-value>)',
        display: 'rgb(var(--color-display) / <alpha-value>)',
        neon: 'rgb(var(--color-neon) / <alpha-value>)',
        gold: 'rgb(var(--color-gold) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        grid: 'rgb(var(--color-grid) / <alpha-value>)',
        panel: 'rgb(var(--color-panel) / <alpha-value>)',
        'footer-bg': 'rgb(var(--color-footer-bg) / <alpha-value>)',
        'footer-text': 'rgb(var(--color-footer-text) / <alpha-value>)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        terminal: '72rem',
        /** ~80ch blog article column (760–860px target) */
        'blog-prose': '52.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
export default config