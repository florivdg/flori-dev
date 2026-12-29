const display = {
  fontFamily: 'var(--font-space-grotesk)',
  fontWeight: '700',
  letterSpacing: '-0.03em',
  textWrap: 'balance',
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      typography: {
        flori: {
          css: {
            // The palette flips by itself, so there is no `prose-invert`.
            '--tw-prose-body': 'var(--ink)',
            '--tw-prose-headings': 'var(--ink)',
            '--tw-prose-lead': 'var(--ink)',
            '--tw-prose-links': 'var(--ink)',
            '--tw-prose-bold': 'var(--ink)',
            '--tw-prose-counters': 'var(--soft)',
            '--tw-prose-bullets': 'var(--accent)',
            '--tw-prose-hr': 'var(--line)',
            '--tw-prose-quotes': 'var(--ink)',
            '--tw-prose-quote-borders': 'var(--accent)',
            '--tw-prose-captions': 'var(--soft)',
            '--tw-prose-code': 'var(--ink)',
            '--tw-prose-th-borders': 'var(--line)',
            '--tw-prose-td-borders': 'var(--line)',
            maxWidth: '44rem',
            h1: { ...display, letterSpacing: '-0.04em' },
            h2: display,
            h3: display,
            h4: display,
            a: {
              fontWeight: 'inherit',
              textDecorationThickness: '1px',
              textUnderlineOffset: '0.2em',
            },
            'a:hover': { textDecorationThickness: '2px' },
            ':not(pre) > code': {
              padding: '0.1em 0.35em',
              borderRadius: '0.4em',
              background: 'var(--sheet)',
              fontWeight: '450',
              overflowWrap: 'anywhere',
            },
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
          },
        },
      },
    },
  },
}
