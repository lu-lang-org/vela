#!/usr/bin/env node
// Generates Vela API Reference pages using `lu doc` and syncs logo assets.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(WEBSITE_DIR, '..');
const DOCS_DIR = path.join(WEBSITE_DIR, 'src', 'content', 'docs');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function stripLeadingH1(md) {
  return md.replace(/^#\s+[^\n]+\n+/, '');
}

function writeDoc(relPath, title, description, body) {
  const fullPath = path.join(DOCS_DIR, relPath);
  ensureDir(path.dirname(fullPath));
  const content = `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n---\n\n${body.trim()}\n`;
  fs.writeFileSync(fullPath, content, 'utf8');
}

// 1. Copy logo assets.
const logoSrc = path.join(REPO_ROOT, 'assets', 'logo.svg');
if (fs.existsSync(logoSrc)) {
  ensureDir(path.join(WEBSITE_DIR, 'src', 'assets'));
  ensureDir(path.join(WEBSITE_DIR, 'public'));
  fs.copyFileSync(logoSrc, path.join(WEBSITE_DIR, 'src', 'assets', 'logo.svg'));
  fs.copyFileSync(logoSrc, path.join(WEBSITE_DIR, 'public', 'favicon.svg'));
}

// 2. Auto-generate API reference for every Vela module via `lu doc`.
const luBin = process.env.LU_BIN || 'lu';
const modules = [
  { file: 'app.lu', slug: 'app', title: 'App & Groups', desc: 'Vela application builder, nested route groups, dispatch, and HTTP/TLS/H2C servers.' },
  { file: 'req.lu', slug: 'req', title: 'Req', desc: 'Immutable incoming request extractors (params, query, form, cookies, headers, state).' },
  { file: 'reply.lu', slug: 'reply', title: 'Reply', desc: 'Composable outgoing response builders (JSON, HTML, cookies, downloads, SSE, stream, WebSockets).' },
  { file: 'router.lu', slug: 'router', title: 'Router', desc: 'Segment router types and matching primitives.' },
  { file: 'middleware.lu', slug: 'middleware', title: 'Middleware', desc: 'Built-in production middlewares (recover, logger, CORS, JWT, BasicAuth, ETag, rate limit, Prometheus).' },
  { file: 'cookies.lu', slug: 'cookies', title: 'Cookies', desc: 'RFC 6265 Cookie builder and parser.' },
  { file: 'static.lu', slug: 'static', title: 'Static Files', desc: 'Safe static file serving with MIME detection and ETag/304 support.' },
];

for (const mod of modules) {
  const full = path.join(REPO_ROOT, mod.file);
  const out = execFileSync(luBin, ['doc', full], { encoding: 'utf8' });
  writeDoc(`api/${mod.slug}.md`, mod.title, mod.desc, stripLeadingH1(out));
}

console.log(`[vela-docs] Generated ${modules.length} API reference pages via \`${luBin} doc\`.`);
