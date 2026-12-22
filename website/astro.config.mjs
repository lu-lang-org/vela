import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const luGrammar = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, './src/grammars/lu.tmLanguage.json'), 'utf8'),
);
luGrammar.name = 'lu';
luGrammar.aliases = ['lu-lang'];

const site = process.env.SITE_URL || 'https://lu-lang-org.github.io';
const base = process.env.SITE_BASE ?? '/vela';

export default defineConfig({
  site,
  base,
  integrations: [
    starlight({
      title: 'Vela',
      description: 'Fast, ergonomic web framework for the Lu programming language.',
      logo: {
        src: './src/assets/logo.svg',
      },
      favicon: '/favicon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/lu-lang-org/vela' },
      ],
      editLink: {
        baseUrl: 'https://github.com/lu-lang-org/vela/edit/main/website/',
      },
      customCss: ['./src/styles/custom.css'],
      expressiveCode: {
        shiki: {
          langs: [luGrammar],
        },
      },
      sidebar: [
        {
          label: 'Guides',
          items: [
            { label: 'Getting Started', slug: 'guides/getting-started' },
            { label: 'Routing & Groups', slug: 'guides/routing' },
            { label: 'Req & Reply', slug: 'guides/req-reply' },
            { label: 'Middlewares', slug: 'guides/middleware' },
            { label: 'Static Files & Testing', slug: 'guides/static-and-testing' },
          ],
        },
        {
          label: 'API Reference',
          autogenerate: { directory: 'api' },
        },
      ],
    }),
  ],
});
