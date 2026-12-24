import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const html = fs.readFileSync(path.resolve('public/index.html'), 'utf8');
const css = fs.readFileSync(path.resolve('public/assets/build.css'), 'utf8');
const workerSrc = fs.readFileSync(path.resolve('src/index.ts'), 'utf8');

test('HTML adheres to NCD brand, accessibility and governance rules', () => {
  assert.match(html, /lang="en-GB"/);
  assert.match(html, /Skip to content/);
  assert.match(html, /17324367/);
  assert.match(html, /Social Enterprise UK Member/);
  assert.doesNotMatch(html, /Certified Social Enterprise UK/i);
  assert.doesNotMatch(html, /North Staffordshire/i);
  assert.match(html, /no patient-identifiable data/i);
  assert.match(html, /DCB0129/);
  assert.match(html, /DTAC/);
  assert.match(html, /academy\.openai\.com\/public\/courses\/ai-foundations/);
  assert.match(html, /Build foundational generative AI skills/);
  assert.match(html, /Anthropic Academy: AI Fluency/);
  assert.match(html, /Introduction to Generative AI/);
  assert.match(html, /Intro to AI Ethics/);
  assert.match(html, /Elements of AI/);
});

test('CSS uses NCD colour tokens and NHS-aligned yellow/navy focus ring', () => {
  assert.match(css, /--navy:\s*#011b32/i);
  assert.match(css, /--text-blue:\s*#0068a8/i);
  assert.match(css, /--blue:\s*#01acfd/i);
  assert.match(css, /outline:\s*3px solid #ffeb3b/i);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('Worker avoids hardcoded secrets, Math.random, and Sentry PII leakage', () => {
  assert.doesNotMatch(workerSrc, /Math\.random\(/);
  assert.match(workerSrc, /crypto\.getRandomValues/);
  assert.match(workerSrc, /satisfies ExportedHandler<Env>/);
  assert.match(workerSrc, /X-Automation-Webhook-Token/);
  assert.match(workerSrc, /IG-Safety-Check/);
  assert.match(workerSrc, /userInfo:\s*false/);
  assert.match(workerSrc, /httpBodies:\s*\[\]/);
  assert.match(workerSrc, /delete event\.request\.data/);
  assert.match(workerSrc, /delete event\.user/);
  assert.match(workerSrc, /help\.nursingcitizendevelopment\.com/);
});
