<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./public/assets/ncd-logo-reversed.png">
  <source media="(prefers-color-scheme: light)" srcset="./public/assets/ncd-logo-positive.png">
  <img alt="Nursing Citizen Development CIC" src="./public/assets/ncd-logo-positive.png" width="220">
</picture>

# Build With Us — Nurse Citizen Developer Front Door

**Open-source, zero-PII app-request and course-verification portal for [Nursing Citizen Development CIC](https://nursingcitizendevelopment.com)**

[![Live Portal](https://img.shields.io/badge/Live-build.nursingcitizendevelopment.com-0068A8?style=for-the-badge&logo=cloudflare&logoColor=white)](https://build.nursingcitizendevelopment.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-01ACFD?style=for-the-badge)](./LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Runtime-Cloudflare%20Workers-011B32?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](https://workers.cloudflare.com/)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA-0068A8?style=for-the-badge)](#accessibility--brand-guardrails)
[![Monitoring](https://img.shields.io/badge/Telemetry-Sentry%20EU%20Zero--PII-011B32?style=for-the-badge&logo=sentry&logoColor=white)](#privacy--security-by-design)

<br>

<a href="https://build.nursingcitizendevelopment.com/">
  <img src="./public/assets/og-image.jpg" alt="Build With Us — Nursing Citizen Development CIC portal banner" width="820" />
</a>

<br>

[Live Portal](https://build.nursingcitizendevelopment.com/) · [Interactive Architecture Walkthrough](https://build.nursingcitizendevelopment.com/walkthrough/) · [AI Nursing Toolkit](https://practicedev.cloud/) · [Nursing Copilot Handbook](https://handbook.nursingcitizendevelopment.com/) · [Open Nursing Core (FHIR)](https://opennursingcoreig.com/) · [Report a Bug](https://github.com/Clinical-Quality-Artifical-Intelligence/ncd-build/issues)

</div>

---

## Why This Exists

Nurses, midwives, students, and NHS clinical teams regularly reach out asking how to turn a frontline idea into a safe digital tool. **Build With Us** provides a single, transparent front door that:

1. **Upholds the Citizen Development ethos** — encouraging nurses to complete one of **6 vetted, 100% free beginner AI courses** before requesting hands-on build support.
2. **Triages every request into the right governance lane** — automatically tagging course-verified learners (`Verified-Learner`) and clinical-safety/IG flags (`IG-Safety-Check`) before a single line of code is written.
3. **Runs at £0 infrastructure cost with strict zero-PII design** — no third-party file bucket storing personal PDFs, no client-side webhook secrets, and scrubbed EU-hosted error telemetry.

---

## Three Build Pathways

| Pathway | Who It's For | Verification & Governance | Jira `APP` Auto-Labels |
|---|---|---|---|
| **1. Nurse Citizen Builder** *(Course Verified)* | Nurses, midwives & students who have completed one of the 6 free beginner AI courses and want mentoring or open-source build support | Requires selecting a completed course + providing a verifiable `https://` badge/transcript link (or ticking PDF-ready-by-email) | `Citizen-Builder`, `Verified-Learner`, `build-intake` |
| **2. CIC / Grant Co-Design** | Public-good nursing tools co-designed with Nursing Citizen Development CIC or charitable/academic grants | Optional course check + upfront patient-data & clinical-decision screening | `CIC-Grant`, `build-intake` *(+ `IG-Safety-Check` / `Verified-Learner` if applicable)* |
| **3. NHS Trust / Commissioned Build** | NHS Trusts, ICBs, or universities commissioning scoped builds, pilots, or clinical-safety alignment | Upfront screening for PID, DPIA, DCB0129 / DCB0160, and DTAC readiness | `Trust-Commissioned`, `build-intake` *(+ `IG-Safety-Check` if flagged)* |

---

## 6 Vetted Free Beginner AI Courses

Every course featured in the portal is **100% free** and offers a verifiable digital badge or completion certificate:

| Course | Provider | Focus |
|---|---|---|
| **AI Foundations** | OpenAI Academy | How AI works, clear prompting, reviewing outputs, and responsible use |
| **Build foundational generative AI skills** | Microsoft Learn | Responsible AI, effective prompting, and Microsoft Copilot Chat |
| **AI Fluency** | Anthropic Academy | Effective prompting, critical evaluation, and accountable AI collaboration |
| **Introduction to Generative AI** | Google Cloud Skills Boost | Core generative AI concepts, model limits, and responsible use |
| **Intro to AI Ethics** | Kaggle | Fairness, bias detection, human-centred design, and ethical guardrails |
| **Elements of AI** | University of Helsinki | Accessible, non-technical foundations of how AI works in practice |

---

## Architecture

> **Explore interactively:** Open the **[Live Interactive Architecture Walkthrough](https://build.nursingcitizendevelopment.com/walkthrough/)** to click through all 4 layers, inspect code snippets, and play the 6-step voice walkthrough in your browser.

```mermaid
flowchart LR
    U["Nurse / Student / NHS Team"] --> UI["Static UI (public/)<br/>NCD flat design · WCAG 2.2 AA"]
    UI -->|"POST /api/request"| W["Cloudflare Worker (src/index.ts)<br/>Validation · Course Check · Safety Flags"]
    W -->|"Encrypted Cloudflare Secrets"| J["Jira Kanban Board (APP)<br/>Auto-labelled Triage Card"]
    W -->|"Zero-PII EU Telemetry"| S["Sentry EU (Frankfurt)<br/>beforeSend Scrubbing"]
```

- **Frontend (`public/`):** Pure semantic HTML, CSS, and vanilla JavaScript — zero framework bloat, fast loading on NHS ward Wi-Fi and mobile devices.
- **Design system (`public/assets/tokens.css`):** Shared NCD spacing, type, corner and breakpoint values, copied from the design system and never edited here. Raise the `?v=` number on the stylesheet links with each CSS change.
- **Backend (`src/index.ts`):** TypeScript Cloudflare Worker handling `GET /api/health` and `POST /api/request` with strict input sanitisation, `crypto.getRandomValues` reference IDs (`NCD-BUILD-XXXXXX`), and server-side webhook forwarding.
- **Tests (`test/worker.test.mjs`):** Automated guardrail checks verifying NCD brand tokens, NHS-aligned yellow/navy focus rings, WCAG accessibility rules, zero hardcoded secrets, zero `Math.random`, and Sentry PII scrubbing.

---

## Privacy & Security by Design

- **Zero patient-identifiable data (PID):** Intake forms explicitly instruct users never to enter patient, service-user, or confidential colleague details, and flag clinical-decision or patient-data concepts for **DPIA / DCB0129 / DCB0160 / DTAC** review (`IG-Safety-Check`).
- **No uploaded PDF storage:** Learner certificates are verified via public `https://` badge/transcript URLs or direct follow-up email — avoiding unencrypted buckets and keeping hosting strictly £0.
- **Zero-PII Sentry EU monitoring:** `@sentry/cloudflare` v11 runs with `dataCollection` disabled (`userInfo`, `cookies`, `httpHeaders`, `httpBodies`, `urlQueryParams` all off) plus a `beforeSend` scrubber targeting EU Frankfurt ingestion (`ingest.de.sentry.io`).
- **Secrets stay off Git:** `JIRA_WEBHOOK_URL` and `JIRA_WEBHOOK_TOKEN` are stored exclusively as encrypted Cloudflare Worker Secrets.

---

## Quick Start

```bash
git clone https://github.com/Clinical-Quality-Artifical-Intelligence/ncd-build.git
cd ncd-build
npm install
```

### Configure Secrets (Cloudflare Workers)

```bash
npx wrangler secret put JIRA_WEBHOOK_URL
npx wrangler secret put JIRA_WEBHOOK_TOKEN
```

### Verify & Run Locally

```bash
npm run types       # Regenerate Worker types
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Run brand, accessibility & security guardrails
npm run dev         # Local Wrangler preview
```

### Deploy

```bash
npm run deploy
```

<details>
<summary><strong>Optional: Embedding a 3-Minute Loom Briefing Video</strong></summary>

In `public/index.html`, replace the Loom comment inside the "Pick your route" card with:

```html
<div class="loom-embed-wrap">
  <iframe
    src="https://www.loom.com/embed/YOUR_LOOM_VIDEO_ID"
    allowfullscreen
    title="Three ways to build with Nursing Citizen Development CIC">
  </iframe>
</div>
```

</details>

---

## Accessibility & Brand Guardrails

- Built with the **NCD Blue** palette (`#011B32` Deep Navy, `#0068A8` NCD Blue, `#01ACFD` / `#66D1FF` Stethoscope Blue) and WCAG 2.2 AA contrast ratios.
- Keyboard-first navigation with high-visibility `#FFEB3B` / `#011B32` NHS-aligned focus rings, semantic ARIA regions, and reduced-motion support.

---

## Licence & Trademarks

- **Source code:** Licensed under the **[MIT License](./LICENSE)** (`Copyright (c) 2026 Nursing Citizen Development CIC`). Other NHS teams, universities, and nurse-led social enterprises are welcome to reuse and adapt this intake-portal pattern.
- **Trademarks & educational content:** The MIT licence applies strictly to the software code in this repository. The **Nursing Citizen Development CIC** name, logos, and separate educational works (such as [nursing-ai-toolkit](https://github.com/Clinical-Quality-Artifical-Intelligence/nursing-ai-toolkit), licensed under `CC BY-NC 4.0`) remain governed by their respective rights and licences.

---

<div align="center">
  <sub>
    Built by <strong>Nursing Citizen Development CIC</strong> · UK Community Interest Company No. <a href="https://find-and-update.company-information.service.gov.uk/company/17324367">17324367</a> · Social Enterprise UK Member #18192 · People and Planet First Verified
  </sub>
</div>
