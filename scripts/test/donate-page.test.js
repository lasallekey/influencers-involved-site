import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cfg = JSON.parse(readFileSync(join(root, 'src', 'config.json'), 'utf8'));
const donate = readFileSync(join(root, 'site', 'donate', 'index.html'), 'utf8');
const ZEFFY = 'https://www.zeffy.com/en-US/donation-form/support-influencers-involved';

test('the committed Donate page matches the donate.underConstruction switch in src/config.json', () => {
  if (cfg.donate.underConstruction === true) {
    assert.match(donate, /Our Donate page is under construction\./);
    assert.ok(!/zeffy|paypal|donorbox|stripe/i.test(donate), 'no donation provider link or mention while under construction');
    assert.match(donate, /href="\/challenge\/#join"/); assert.match(donate, /href="\/contact\/"/);
  } else {
    assert.ok(donate.includes(ZEFFY), 'the full Donate page links to Zeffy');
    assert.ok(!/under construction/i.test(donate));
  }
});

test('the Donate route, navigation entry, canonical and sitemap entry are unchanged either way', () => {
  assert.match(donate, /<link rel="canonical" href="https:\/\/influencersinvolved\.org\/donate\/"/);
  assert.match(donate, /<a href="\/donate\/" aria-current="page">Donate<\/a>/);
  assert.match(readFileSync(join(root, 'site', 'sitemap.xml'), 'utf8'), /<loc>https:\/\/influencersinvolved\.org\/donate\/<\/loc>/);
});

test('only the Donate page links to Zeffy directly, so the under-construction page closes every on-site giving path', () => {
  for (const p of ['', 'challenge', 'about', 'transparency', 'contact', 'privacy']) {
    assert.ok(!readFileSync(join(root, 'site', p, 'index.html'), 'utf8').includes('zeffy.com/en-US/donation-form'), `/${p} must not link to the Zeffy form`);
  }
});
