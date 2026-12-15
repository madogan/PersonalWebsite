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
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        sand: 'rgb(var(--color-sand) / <alpha-value>)',
        terracotta: 'rgb(var(--color-terracotta) / <alpha-value>)',
        turquoise: 'rgb(var(--color-turquoise) / <alpha-value>)',
        'article-bg': 'rgb(var(--color-article-bg) / <alpha-value>)',
        'footer-bg': 'rgb(var(--color-footer-bg) / <alpha-value>)',
        'footer-text': 'rgb(var(--color-footer-text) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--color-terracotta) / <alpha-value>)',
          cyan: 'rgb(var(--color-turquoise) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['var(--font-source-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      fontSize: {
        kick: ['0.8125rem', { lineHeight: '1.4', letterSpacing: '0.2em' }],
      },
      maxWidth: {
        kervan: '1140px',
      },
      borderRadius: {
        'kervan-sm': 'var(--radius-sm)',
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