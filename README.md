# Build With Us (`build.nursingcitizendevelopment.com`)

Nurse-led app building front door for **Nursing Citizen Development CIC** (Company No. 17324367).

Routes incoming app-building enquiries cleanly across three pathways:
1. **Build It Yourself (£0 DIY)** — Instant launchpad to free NCD Toolkit guides, 411 Copilot prompts, and free OpenAI/Codex courses.
2. **CIC or Grant Co-Design** — Structured brief logged directly into Jira `APP` (`CIC-Grant`).
3. **NHS Trust or Commissioned Build** — Structured brief with upfront PID / DPIA / DCB0129 / DTAC screening logged directly into Jira `APP` (`Trust-Commissioned`, plus `IG-Safety-Check` when flagged).

## Architecture

- **Cloudflare Worker + Static Assets** (`wrangler.jsonc`): serves the static NCD Blue Liquid Glass frontend (`public/`) and handles `POST /api/request` server-side (`src/index.ts`) so the Jira Automation Incoming Webhook URL and token stay strictly hidden in Cloudflare Secrets.
- **Secrets (never committed):**
  ```bash
  npx wrangler secret put JIRA_WEBHOOK_URL
  npx wrangler secret put JIRA_WEBHOOK_TOKEN
  ```

## Local Development & Verification

```bash
npm install
npm run types
npm run typecheck
npm test
npm run dev
```

## Embedding Your 3-Minute Loom Video

In `public/index.html`, replace the button inside `<aside class="briefing-card">` with:
```html
<div class="loom-embed-wrap">
  <iframe src="https://www.loom.com/embed/YOUR_LOOM_VIDEO_ID" allowfullscreen title="Three ways to build with Nursing Citizen Development CIC"></iframe>
</div>
```
