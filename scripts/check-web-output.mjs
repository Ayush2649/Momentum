import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Angular's deferred CSS onload handler is blocked by our script-src policy.
// Check emitted HTML, since source-level tests cannot catch this build transform.
const html = readFileSync(new URL('../apps/web/dist/web/browser/index.html', import.meta.url), 'utf8');
const stylesheets = html.match(/<link\b[^>]*rel="stylesheet"[^>]*>/g) ?? [];
assert.ok(stylesheets.length > 0, 'Production HTML must load a stylesheet');
for (const link of stylesheets) {
  assert.doesNotMatch(link, /\bmedia="print"|\bonload=/i, 'Styles must load without inline scripts');
}
console.log('Production stylesheet loads without inline JavaScript');
