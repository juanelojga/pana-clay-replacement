import { mockPlugin } from './mock-host.mjs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { panaTrick } from 'pana-clay-replacement/vite';

// `npm run trick:build -- <trick folder>` compiles ui/ into ../gui/, the folder Pana serves.
export default defineConfig({
  // Keep adjacent Svelte blocks separated. The Pana validator reserves double braces for HTML.
  build: { rolldownOptions: { output: { minify: { codegen: { removeWhitespace: false } } } } },
  plugins: [
    mockPlugin(),
    svelte({ configFile: fileURLToPath(new URL('svelte.config.js', import.meta.url)) }),
    // The design system components this GUI uses. What they require is added for you,
    // and only these are copied into gui/design/. Ids: docs/README.md.
    panaTrick({
      components: [
        'segmentedcontrol',
        'switch',
        'badge',
        'numberinput',
        'toast',
        'tokenizer',
        'dialog',
        'dropdown',
        'textarea',
        'fileinput',
        'selector',
        'table',
        'progressbar',
        'bottomsheet',
        'checkbox',
        'pagination',
        'radiolist',
        'avatar',
        'textinput',
        'button',
        'iconbutton',
        'icon',
        'list',
        'emptystate',
        'skeleton',
        'banner',
        'alertdialog',
      ],
    }),
  ],
  resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
});
