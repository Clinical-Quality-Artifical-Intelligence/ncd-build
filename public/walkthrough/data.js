window.WALKTHROUGH_DATA = {
  repo: "Clinical-Quality-Artifical-Intelligence/ncd-build",
  subpath: "",
  diffRange: "",
  branch: "main",
  title: "ncd-build · Nursing Citizen Development CIC",
  subtitle: "Zero-PII Nurse Citizen Developer App Portal · Interactive Architecture Walkthrough",
  layers: [
    { id: "entry",      name: "Frontend & Intake UI",    color: "#0068A8", accent: "#66D1FF", bg: "rgba(0, 104, 168, 0.10)" },
    { id: "worker",     name: "Cloudflare Edge Worker",  color: "#01ACFD", accent: "#7DD3FC", bg: "rgba(1, 172, 253, 0.08)" },
    { id: "quality",    name: "Guardrails & Tooling",    color: "#10B981", accent: "#6EE7B7", bg: "rgba(16, 185, 129, 0.08)" },
    { id: "governance", name: "Open-Source & Discovery", color: "#8B5CF6", accent: "#C4B5FD", bg: "rgba(139, 92, 246, 0.08)" }
  ],
  nodes: [
    {
      id: "html",
      label: "index.html",
      sub: "WCAG 2.2 AA Front Door",
      path: "public/index.html",
      layer: "entry",
      lines: 411,
      x: 205, y: 26, w: 215, h: 58,
      role: "Semantic British-English intake portal presenting 6 vetted free beginner AI courses, 3 submission pathways, JSM PDF certificate upload, Cal.com booking, and upfront NHS clinical safety screening.",
      snippet: "<select id=\"completedCourse\" name=\"completedCourse\">\n  <option value=\"openai-scope\">Scope AI Solutions — OpenAI Academy</option>\n  <option value=\"ms-copilot\">Get started with Microsoft 365 Copilot</option>\n  <option value=\"anthropic-fluency\">Anthropic Academy: AI Fluency</option>\n</select>"
    },
    {
      id: "css",
      label: "build.css",
      sub: "NCD Blue Design Tokens",
      path: "public/assets/build.css",
      layer: "entry",
      lines: 538,
      x: 495, y: 26, w: 215, h: 58,
      role: "Defines the NCD Blue Liquid Glass visual system (#011B32 navy, #0068A8 blue, #01ACFD accent), responsive 3-pathway cards, reduced-motion rules, and NHS-aligned yellow/navy keyboard focus rings.",
      snippet: ":root {\n  --navy: #011b32;\n  --text-blue: #0068a8;\n  --blue: #01acfd;\n}\n:focus-visible {\n  outline: 3px solid #ffeb3b;\n  outline-offset: 2px;\n}"
    },
    {
      id: "js",
      label: "build.js",
      sub: "Interactive Form Bridge",
      path: "public/assets/build.js",
      layer: "entry",
      lines: 218,
      x: 785, y: 26, w: 215, h: 58,
      role: "Controls pathway selection, dynamically displays the IG/DCB0129 safety callout when PID or clinical decision support is flagged, posts JSON to /api/request, and renders the post-submit JSM certificate link.",
      snippet: "const response = await fetch('/api/request', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(payload)\n});\nshowStatus('green', title, msg, result.reference, payload.certificateByEmail);"
    },
    {
      id: "wrangler",
      label: "wrangler.jsonc",
      sub: "Cloudflare Edge Routing",
      path: "wrangler.jsonc",
      layer: "worker",
      lines: 41,
      x: 260, y: 150, w: 240, h: 58,
      role: "Configures the custom domain build.nursingcitizendevelopment.com, binds ./public as static ASSETS, routes /api/* to the Worker first, and keeps Jira webhook credentials out of Git in encrypted Secrets.",
      snippet: "\"assets\": {\n  \"directory\": \"./public\",\n  \"binding\": \"ASSETS\",\n  \"run_worker_first\": [\"/api/*\"]\n},\n\"routes\": [{ \"pattern\": \"build.nursingcitizendevelopment.com\", \"custom_domain\": true }]"
    },
    {
      id: "worker",
      label: "index.ts",
      sub: "Validation, Jira & Sentry",
      path: "src/index.ts",
      layer: "worker",
      lines: 470,
      x: 640, y: 150, w: 240, h: 58,
      role: "Handles GET /api/health and POST /api/request with 32 KiB body caps, honeypot bot filtering, crypto reference IDs, Verified-Learner and IG-Safety-Check Jira tagging, and zero-PII EU Sentry scrubbing.",
      snippet: "export default Sentry.withSentry(\n  (env: Env) => ({\n    dsn: env.SENTRY_DSN,\n    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },\n    beforeSend(event) { delete event.user; return event; }\n  }),\n  { async fetch(request, env) { /* /api/health, /api/request, ASSETS */ } }\n);"
    },
    {
      id: "pkg",
      label: "package.json",
      sub: "Scripts & MIT Manifest",
      path: "package.json",
      layer: "quality",
      lines: 22,
      x: 205, y: 274, w: 215, h: 58,
      role: "Declares the MIT licence, minimal runtime dependencies (@sentry/cloudflare and wrangler), and repeatable verification commands for types, typecheck, tests, and edge deploys.",
      snippet: "\"license\": \"MIT\",\n\"scripts\": {\n  \"typecheck\": \"tsc --noEmit\",\n  \"test\": \"node --test test/worker.test.mjs\",\n  \"deploy\": \"wrangler deploy\"\n}"
    },
    {
      id: "tsconfig",
      label: "tsconfig.json",
      sub: "Strict Compiler Rules",
      path: "tsconfig.json",
      layer: "quality",
      lines: 13,
      x: 495, y: 274, w: 215, h: 58,
      role: "Enforces strict ESNext TypeScript checking against generated Cloudflare Worker runtime types with zero emit before any deployment reaches production.",
      snippet: "{\n  \"compilerOptions\": {\n    \"target\": \"es2022\",\n    \"module\": \"esnext\",\n    \"strict\": true,\n    \"noEmit\": true\n  }\n}"
    },
    {
      id: "tests",
      label: "worker.test.mjs",
      sub: "Brand & Safety Guardrails",
      path: "test/worker.test.mjs",
      layer: "quality",
      lines: 46,
      x: 785, y: 274, w: 215, h: 58,
      role: "Runs automated Node assertions verifying WCAG focus rings, NCD Blue tokens, all 6 beginner courses, zero Math.random usage, Jira token header isolation, and Sentry zero-PII scrubbing.",
      snippet: "test('Worker avoids hardcoded secrets, Math.random, and Sentry PII leakage', () => {\n  assert.doesNotMatch(workerSrc, /Math\\.random\\(/);\n  assert.match(workerSrc, /crypto\\.getRandomValues/);\n  assert.match(workerSrc, /userInfo:\\s*false/);\n  assert.match(workerSrc, /delete event\\.user/);\n});"
    },
    {
      id: "readme",
      label: "README.md",
      sub: "Open-Source Guide",
      path: "README.md",
      layer: "governance",
      lines: 160,
      x: 205, y: 398, w: 215, h: 58,
      role: "Documents the three build pathways, 6 free beginner AI courses, zero-PII security architecture, secret provisioning, and the boundary between MIT code and CIC trademarks.",
      snippet: "## Three Build Pathways\n1. Nurse Citizen Builder (Course Verified) -> Verified-Learner\n2. CIC / Grant Co-Design -> CIC-Grant\n3. NHS Trust / Commissioned Build -> Trust-Commissioned + IG-Safety-Check"
    },
    {
      id: "license",
      label: "LICENSE",
      sub: "OSI MIT Licence",
      path: "LICENSE",
      layer: "governance",
      lines: 21,
      x: 495, y: 398, w: 215, h: 58,
      role: "Grants OSI-approved MIT open-source licensing for the intake-portal software code so other NHS teams and nurse-led CICs can reuse the pattern freely, while keeping toolkit content separate.",
      snippet: "MIT License\n\nCopyright (c) 2026 Nursing Citizen Development CIC\n\nPermission is hereby granted, free of charge, to any person obtaining a copy..."
    },
    {
      id: "sitemap",
      label: "sitemap.xml",
      sub: "Search Console Discovery",
      path: "public/sitemap.xml",
      layer: "governance",
      lines: 9,
      x: 785, y: 398, w: 215, h: 58,
      role: "Exposes the canonical URL build.nursingcitizendevelopment.com for verified Google Search Console crawling alongside robots.txt and Open Graph social preview assets.",
      snippet: "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n  <url>\n    <loc>https://build.nursingcitizendevelopment.com/</loc>\n    <priority>1.0</priority>\n  </url>\n</urlset>"
    }
  ],
  edges: [
    { id: "html>css",       from: "html",     to: "css",      label: "loads tokens",      detail: "index.html links build.css for NCD Blue Liquid Glass styling and WCAG 2.2 AA focus indicators." },
    { id: "html>js",        from: "html",     to: "js",       label: "binds form DOM",    detail: "index.html loads build.js to manage pathway toggles, IG callouts, and asynchronous form submission." },
    { id: "wrangler>html",  from: "wrangler", to: "html",     label: "serves ASSETS",     detail: "wrangler.jsonc mounts ./public as Cloudflare Static Assets served globally over HTTPS." },
    { id: "js>worker",      from: "js",       to: "worker",   label: "POST /api/request", detail: "build.js serialises the intake brief and submits it as JSON to the Worker API endpoint." },
    { id: "wrangler>worker",from: "wrangler", to: "worker",   label: "routes /api/*",     detail: "wrangler.jsonc runs index.ts first for /api/* routes and injects encrypted Jira Secrets and Sentry config." },
    { id: "pkg>wrangler",   from: "pkg",      to: "wrangler", label: "runs wrangler",     detail: "package.json invokes Wrangler for local previews, type generation, and production Cloudflare deploys." },
    { id: "tsconfig>worker",from: "tsconfig", to: "worker",   label: "strict typecheck",  detail: "tsconfig.json validates src/index.ts with strict null checks and Cloudflare Env bindings." },
    { id: "tests>worker",   from: "tests",    to: "worker",   label: "audits guardrails", detail: "worker.test.mjs inspects src/index.ts, index.html, and build.css to prevent PII leakage or brand regressions." },
    { id: "readme>pkg",     from: "readme",   to: "pkg",      label: "documents scripts", detail: "README.md documents installation, Wrangler secret setup, and the package.json verification commands." },
    { id: "license>readme", from: "license",  to: "readme",   label: "MIT governance",    detail: "LICENSE establishes the OSI MIT software licence referenced in README.md and package.json." },
    { id: "sitemap>wrangler",from: "sitemap", to: "wrangler", label: "indexed asset",     detail: "sitemap.xml is served from public/ by Cloudflare Assets for Google Search Console indexing." }
  ],
  walkthrough: [
    {
      step: 1,
      title: "Architecture Overview: Four Zero-PII Layers",
      focusNode: "html",
      activeNodes: ["html", "css", "js", "wrangler", "worker", "pkg", "tsconfig", "tests", "readme", "license", "sitemap"],
      activeEdges: ["html>css", "html>js", "wrangler>html", "js>worker", "wrangler>worker", "pkg>wrangler", "tsconfig>worker", "tests>worker", "readme>pkg", "license>readme", "sitemap>wrangler"],
      cues: [
        { at: 0.23, phrase: "index.html", nodes: ["html", "css", "js"], focus: "html" },
        { at: 0.48, phrase: "wrangler.jsonc and index.ts", nodes: ["wrangler", "worker"], focus: "worker" },
        { at: 0.79, phrase: "worker.test.mjs", nodes: ["pkg", "tsconfig", "tests"], focus: "tests" },
        { at: 0.96, phrase: "README.md and LICENSE", nodes: ["readme", "license", "sitemap"], focus: "readme" }
      ],
      audio: "audio/step-1.wav",
      summary: "Four lightweight layers power `build.nursingcitizendevelopment.com`: a WCAG 2.2 AA static frontend (`index.html`, `build.css`, `build.js`), a Cloudflare Edge Worker (`wrangler.jsonc`, `index.ts`), automated safety tests (`worker.test.mjs`), and MIT open-source governance (`README.md`, `LICENSE`).",
      narration: "This portal runs on four lightweight layers with zero database cost and zero patient data storage. At the top, index.html, build.css, and build.js deliver an accessible intake experience for nurses and NHS teams. Below that, wrangler.jsonc and index.ts run at the Cloudflare edge to validate requests, hide Jira credentials, and scrub Sentry telemetry. Automated checks in worker.test.mjs enforce brand and privacy guardrails, backed by open-source governance in README.md and LICENSE."
    },
    {
      step: 2,
      title: "Frontend Front Door: `index.html` & `build.css`",
      focusNode: "html",
      activeNodes: ["html", "css"],
      activeEdges: ["html>css"],
      cues: [
        { at: 0.00, phrase: "index.html", nodes: ["html"], focus: "html" },
        { at: 0.55, phrase: "build.css", nodes: ["css"], focus: "css" }
      ],
      audio: "audio/step-2.wav",
      summary: "`public/index.html` guides visitors through 6 vetted free beginner AI courses, 3 pathways, JSM PDF certificate upload, and Cal.com booking, styled by `public/assets/build.css` with NCD Blue tokens and WCAG 2.2 AA focus rings.",
      narration: "Every visit starts in index.html, which introduces six vetted free beginner AI courses and routes nurses, grant partners, and NHS Trusts into three clear submission pathways while explicitly barring patient-identifiable data. It pulls its visual design from build.css, which defines the Nursing Citizen Development blue palette, responsive cards, reduced-motion support, and high-contrast yellow and navy keyboard focus rings aligned with NHS accessibility practice."
    },
    {
      step: 3,
      title: "Client-Side Triage & Submission: `build.js`",
      focusNode: "js",
      activeNodes: ["html", "js", "worker"],
      activeEdges: ["html>js", "js>worker"],
      cues: [
        { at: 0.05, phrase: "build.js", nodes: ["js"], focus: "js" },
        { at: 0.33, phrase: "index.html", nodes: ["html", "js"], focus: "js" },
        { at: 0.72, phrase: "index.ts", nodes: ["worker"], focus: "worker" }
      ],
      audio: "audio/step-3.wav",
      summary: "`public/assets/build.js` adapts form hints for the Nurse Citizen Builder pathway, surfaces the DPIA/DCB0129 warning banner live, posts the JSON payload to `/api/request`, and reveals a direct JSM PDF upload link upon confirmation.",
      narration: "As a user selects a pathway, build.js updates the course verification prompts and watches the patient-data and clinical-decision dropdowns in index.html to surface an immediate Information Governance and clinical safety banner whenever risk is flagged. On submission, it posts a clean JSON brief to index.ts and displays the returned reference code alongside a direct upload link to the Help Desk for PDF course certificates."
    },
    {
      step: 4,
      title: "Edge Routing & Secret Isolation: `wrangler.jsonc` & `index.ts`",
      focusNode: "worker",
      activeNodes: ["wrangler", "worker"],
      activeEdges: ["wrangler>worker"],
      cues: [
        { at: 0.00, phrase: "wrangler.jsonc", nodes: ["wrangler"], focus: "wrangler" },
        { at: 0.45, phrase: "index.ts", nodes: ["worker"], focus: "worker" }
      ],
      audio: "audio/step-4.wav",
      summary: "`wrangler.jsonc` intercepts `/api/*` before static assets and injects encrypted secrets, while `src/index.ts` enforces payload caps, honeypot filtering, course verification, Jira auto-labelling, and EU Sentry zero-PII scrubbing.",
      narration: "At the edge layer, wrangler.jsonc binds the custom domain and routes all API traffic to the Worker before serving static assets, keeping the Jira webhook URL and token strictly inside encrypted Cloudflare secrets. Inside index.ts, incoming briefs pass a strict size cap, a silent bot honeypot, and course-proof validation before generating a cryptographic reference ID, attaching Verified-Learner or IG-Safety-Check labels for Jira, and stripping all user data from EU Sentry error events."
    },
    {
      step: 5,
      title: "Automated Safety Guardrails: `package.json`, `tsconfig.json` & `worker.test.mjs`",
      focusNode: "tests",
      activeNodes: ["pkg", "tsconfig", "tests", "worker"],
      activeEdges: ["tsconfig>worker", "tests>worker"],
      cues: [
        { at: 0.10, phrase: "package.json", nodes: ["pkg"], focus: "pkg" },
        { at: 0.30, phrase: "tsconfig.json", nodes: ["tsconfig"], focus: "tsconfig" },
        { at: 0.58, phrase: "worker.test.mjs", nodes: ["tests", "worker"], focus: "tests" }
      ],
      audio: "audio/step-5.wav",
      summary: "`package.json` coordinates strict TypeScript checks (`tsconfig.json`) and automated assertions in `test/worker.test.mjs` so broken focus rings, hardcoded secrets, `Math.random`, or Sentry PII leaks fail locally before deploy.",
      narration: "Before any release reaches Cloudflare, package.json runs two verification gates. First, tsconfig.json enforces strict TypeScript compilation across the Worker and its environment bindings. Next, worker.test.mjs inspects the HTML, CSS, and Worker source to confirm all six courses, NHS-aligned focus rings, cryptographic reference generation, and zero-PII Sentry scrubbing remain intact."
    },
    {
      step: 6,
      title: "Open-Source Governance & Discovery: `README.md`, `LICENSE` & `sitemap.xml`",
      focusNode: "readme",
      activeNodes: ["readme", "license", "sitemap"],
      activeEdges: ["license>readme"],
      cues: [
        { at: 0.26, phrase: "README.md", nodes: ["readme"], focus: "readme" },
        { at: 0.42, phrase: "LICENSE", nodes: ["license"], focus: "license" },
        { at: 0.84, phrase: "sitemap.xml", nodes: ["sitemap"], focus: "sitemap" }
      ],
      audio: "audio/step-6.wav",
      summary: "`README.md` explains the architecture and deployment workflow, `LICENSE` opens the form code under MIT for NHS and CIC reuse without exposing CIC trademarks, and `public/sitemap.xml` drives verified Google Search Console indexing.",
      narration: "Finally, the governance layer makes the project transparent for NHS reviewers and open-source contributors. README.md maps the pathways, courses, and secret setup, while LICENSE publishes the portal code under the OSI MIT licence so other nurse-led teams can adopt it safely without claiming Nursing Citizen Development trademarks. Alongside them, sitemap.xml keeps the live subdomain cleanly indexed in Google Search Console."
    }
  ]
};
