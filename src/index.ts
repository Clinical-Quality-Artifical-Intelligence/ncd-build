import * as Sentry from '@sentry/cloudflare';

const MAX_BODY_BYTES = 32 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PATHWAY_LABELS: Record<string, { label: string; title: string }> = {
  'citizen-builder': { label: 'Citizen-Builder', title: 'Nurse Citizen Builder (Course Verified)' },
  'cic-grant': { label: 'CIC-Grant', title: 'CIC or Grant Co-Design' },
  'trust-commissioned': { label: 'Trust-Commissioned', title: 'NHS Trust or Commissioned Build' },
};

const COURSE_LABELS: Record<string, string> = {
  none: 'Not yet completed',
  'openai-foundations': 'AI Foundations (OpenAI Academy)',
  'ms-genai-foundations': 'Build foundational generative AI skills (Microsoft Learn)',
  // No longer offered on the page; kept so forms opened before the change still submit correctly.
  'openai-scope': 'Scope AI Solutions (OpenAI Academy)',
  'ms-copilot': 'Get started with Microsoft 365 Copilot (Microsoft Learn)',
  'anthropic-fluency': 'Anthropic Academy: AI Fluency (Anthropic)',
  'google-genai': 'Introduction to Generative AI (Google Cloud Skills Boost)',
  'kaggle-ethics': 'Intro to AI Ethics (Kaggle Learn)',
  'elements-of-ai': 'Elements of AI (University of Helsinki)',
  'other-vetted': 'Other vetted free AI / NHS Learning Hub course',
};

const FUNDING_LABELS: Record<string, string> = {
  grant: 'Grant bid / NIHR / charity partnership',
  'trust-budget': 'NHS Trust, ICB or university budget',
  unsure: 'Unsure — exploring options with NCD CIC',
  'diy-zero': 'No budget (£0) — open community idea',
};

const TIMELINE_LABELS: Record<string, string> = {
  exploratory: 'Exploratory / early thinking',
  '1-3-months': 'Within 1–3 months',
  '3-6-months': 'Within 3–6 months',
  '6-plus-months': '6+ months / grant cycle',
};

const RISK_LABELS: Record<string, string> = {
  no: 'No',
  unsure: 'Unsure — needs review',
  yes: 'Yes — IG / Clinical Safety gate required',
};

interface AppRequestPayload {
  pathway?: unknown;
  name?: unknown;
  email?: unknown;
  organisation?: unknown;
  role?: unknown;
  appTitle?: unknown;
  problem?: unknown;
  completedCourse?: unknown;
  certificateUrl?: unknown;
  certificateByEmail?: unknown;
  patientData?: unknown;
  clinicalDecision?: unknown;
  funding?: unknown;
  timeline?: unknown;
  consent?: unknown;
  website_url?: unknown;
}

export interface ValidatedRequest {
  pathway: 'citizen-builder' | 'cic-grant' | 'trust-commissioned';
  name: string;
  email: string;
  organisation: string;
  role: string;
  appTitle: string;
  problem: string;
  completedCourse: string;
  certificateUrl: string;
  certificateByEmail: boolean;
  patientData: 'no' | 'unsure' | 'yes';
  clinicalDecision: 'no' | 'unsure' | 'yes';
  funding: string;
  timeline: string;
}

function generateReference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (const byte of bytes) {
    suffix += alphabet[byte % alphabet.length];
  }
  return `NCD-BUILD-${suffix}`;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

export function validatePayload(raw: AppRequestPayload): { ok: true; data: ValidatedRequest } | { ok: false; error: string } {
  const pathwayRaw = cleanText(raw.pathway, 40);
  const pathway: 'citizen-builder' | 'cic-grant' | 'trust-commissioned' =
    pathwayRaw === 'trust-commissioned'
      ? 'trust-commissioned'
      : pathwayRaw === 'citizen-builder'
        ? 'citizen-builder'
        : 'cic-grant';

  const name = cleanText(raw.name, 120);
  const email = cleanText(raw.email, 160).toLowerCase();
  const organisation = cleanText(raw.organisation, 160);
  const role = cleanText(raw.role, 120);
  const appTitle = cleanText(raw.appTitle, 140);
  const problem = cleanText(raw.problem, 3000);
  const completedCourseRaw = cleanText(raw.completedCourse, 40);
  const completedCourse = Object.prototype.hasOwnProperty.call(COURSE_LABELS, completedCourseRaw)
    ? completedCourseRaw
    : 'none';
  const certificateUrl = cleanText(raw.certificateUrl, 500);
  const certificateByEmail = raw.certificateByEmail === true;

  const patientDataRaw = cleanText(raw.patientData, 20);
  const patientData: 'no' | 'unsure' | 'yes' =
    patientDataRaw === 'yes' || patientDataRaw === 'unsure' ? patientDataRaw : 'no';

  const clinicalRaw = cleanText(raw.clinicalDecision, 20);
  const clinicalDecision: 'no' | 'unsure' | 'yes' =
    clinicalRaw === 'yes' || clinicalRaw === 'unsure' ? clinicalRaw : 'no';

  const funding = cleanText(raw.funding, 40) || 'unsure';
  const timeline = cleanText(raw.timeline, 40) || 'exploratory';

  if (name.length < 2) return { ok: false, error: 'Please enter your full name.' };
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Please enter a valid work or organisational email address.' };
  if (organisation.length < 2) return { ok: false, error: 'Please enter your organisation (or write Independent).' };
  if (role.length < 2) return { ok: false, error: 'Please enter your role or profession.' };
  if (appTitle.length < 3) return { ok: false, error: 'Please enter a short working title for your app or tool.' };
  if (problem.length < 20) return { ok: false, error: 'Please provide at least a short paragraph describing the problem and who benefits.' };

  if (certificateUrl.length > 0 && !/^https:\/\/[^\s]+$/i.test(certificateUrl)) {
    return { ok: false, error: 'Please enter a valid https:// badge or certificate link (or leave it blank).' };
  }

  if (pathway === 'citizen-builder') {
    if (completedCourse === 'none') {
      return {
        ok: false,
        error: 'For the Nurse Citizen Builder pathway, please select one of the completed beginner courses first.',
      };
    }
    if (certificateUrl.length === 0 && !certificateByEmail) {
      return {
        ok: false,
        error: 'Please paste your verifiable badge/certificate link or tick the PDF-by-email confirmation box.',
      };
    }
  }

  if (raw.consent !== true) return { ok: false, error: 'Please confirm there is no patient-identifiable data and consent to triage storage.' };

  return {
    ok: true,
    data: {
      pathway,
      name,
      email,
      organisation,
      role,
      appTitle,
      problem,
      completedCourse,
      certificateUrl,
      certificateByEmail,
      patientData,
      clinicalDecision,
      funding,
      timeline,
    },
  };
}

export function buildJiraWebhookBody(data: ValidatedRequest, reference: string) {
  const pathMeta = PATHWAY_LABELS[data.pathway];
  const needsSafetyGate =
    data.patientData === 'yes' ||
    data.patientData === 'unsure' ||
    data.clinicalDecision === 'yes' ||
    data.clinicalDecision === 'unsure';

  const hasVerifiedCourse =
    data.completedCourse !== 'none' && (data.certificateUrl.length > 0 || data.certificateByEmail);

  const labels = [pathMeta.label, 'build-intake'];
  if (hasVerifiedCourse) labels.push('Verified-Learner');
  if (needsSafetyGate) labels.push('IG-Safety-Check');
  if (data.funding === 'diy-zero') labels.push('DIY-Check');

  const learnerBlock =
    data.completedCourse !== 'none'
      ? [
          '',
          '--- CITIZEN DEVELOPER COURSE VERIFICATION ---',
          `Completed Course: ${COURSE_LABELS[data.completedCourse] ?? data.completedCourse}`,
          `Badge / Certificate URL: ${data.certificateUrl || 'Not provided (PDF ready to attach on email reply)'}`,
          `PDF Ready by Email: ${data.certificateByEmail ? 'Yes' : 'No'}`,
        ].join('\n')
      : '';

  const safetyBlock = needsSafetyGate
    ? [
        '',
        '--- MANDATORY IG & CLINICAL SAFETY GATE ---',
        '- [ ] Confirm zero PID during discovery',
        '- [ ] Screen DPIA / Trust IG requirements',
        '- [ ] Screen NHS DCB0129 / DCB0160 CSO involvement',
        '- [ ] Screen NHS DTAC & UKCA / MHRA SaMD status',
        '- [ ] Create Confluence scoping brief from "App Discovery & Clinical Safety Scoping Template" (NCDHUB)',
      ].join('\n')
    : '\n--- IG & SAFETY STATUS ---\nNo patient-identifiable data or clinical decision support reported at intake (verify during triage).';

  const description = [
    `Reference: ${reference}`,
    `Pathway: ${pathMeta.title}`,
    `Submitted: ${new Date().toISOString()}`,
    '',
    '--- REQUESTER ---',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Organisation: ${data.organisation}`,
    `Role: ${data.role}`,
    '',
    '--- PROJECT BRIEF ---',
    `Working Title: ${data.appTitle}`,
    `Funding Route: ${FUNDING_LABELS[data.funding] ?? data.funding}`,
    `Target Timeline: ${TIMELINE_LABELS[data.timeline] ?? data.timeline}`,
    `Patient-Identifiable Data (PID): ${RISK_LABELS[data.patientData]}`,
    `Clinical Decision / Triage Scope: ${RISK_LABELS[data.clinicalDecision]}`,
    '',
    'Problem & Beneficiaries:',
    data.problem,
    learnerBlock,
    safetyBlock,
    '',
    '--- NEXT ACTIONS (ROVO / TRIAGE) ---',
    '1. Ask Rovo if an existing NCD GitHub repo or Toolkit page already covers this need.',
    '2. Decide route: DIY redirect / 20-min discovery call / Confluence scoping brief.',
  ].join('\n');

  return {
    reference,
    summary: `[${pathMeta.label}] ${data.appTitle} — ${data.organisation}`,
    description,
    labels,
    pathLabel: pathMeta.label,
    igLabel: needsSafetyGate ? 'IG-Safety-Check' : 'Standard-Triage',
    requesterEmail: data.email,
    organisation: data.organisation,
    pathway: data.pathway,
    needsSafetyGate,
  };
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
    },
  });
}

async function readBoundedText(request: Request, maxBytes: number): Promise<string | null> {
  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > maxBytes) {
    return null;
  }
  if (!request.body) return '';

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let result = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      result += decoder.decode(value, { stream: true });
    }
    result += decoder.decode();
    return result;
  } finally {
    reader.releaseLock();
  }
}

const HELP_CENTRE_BASE = 'https://nursingcitizendevelopment.atlassian.net/servicedesk/customer';

const HELP_SHORTCUTS: Record<string, string> = {
  '/certificate': `${HELP_CENTRE_BASE}/portal/1/create/10014`,
  '/certificates': `${HELP_CENTRE_BASE}/portal/1/create/10014`,
  '/support': `${HELP_CENTRE_BASE}/portal/1/create/10012`,
  '/bug': `${HELP_CENTRE_BASE}/portal/1/create/10012`,
  '/partner': `${HELP_CENTRE_BASE}/portal/1/create/10015`,
  '/partners': `${HELP_CENTRE_BASE}/portal/1/create/10015`,
  '/book': 'https://cal.com/nursingcitizendevelopment',
};

export default Sentry.withSentry(
  (env: Env) => ({
    dsn: env.SENTRY_DSN,
    release: env.CF_VERSION_METADATA?.id,
    environment: env.SENTRY_ENVIRONMENT || 'production',
    tracesSampleRate: 0.2,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    beforeSend(event) {
      // Strict UK GDPR / NHS IG guardrail: strip request bodies, cookies, headers, and user identity
      if (event.request) {
        delete event.request.data;
        delete event.request.cookies;
        delete event.request.headers;
      }
      delete event.user;
      return event;
    },
  }),
  {
    async fetch(request: Request, env: Env): Promise<Response> {
      const url = new URL(request.url);

      // Clean custom-domain shortcut: help.nursingcitizendevelopment.com -> NCD Help Centre
      if (url.hostname === 'help.nursingcitizendevelopment.com') {
        const cleanPath = url.pathname.replace(/\/+$/, '').toLowerCase();
        const target = HELP_SHORTCUTS[cleanPath] || `${HELP_CENTRE_BASE}/`;
        return Response.redirect(target, 302);
      }

      if (url.pathname === '/api/health') {
        return jsonResponse({
          ok: true,
          service: 'ncd-build',
          jiraProject: env.JIRA_PROJECT_KEY,
          jiraConfigured: Boolean(env.JIRA_WEBHOOK_URL),
          sentryConfigured: Boolean(env.SENTRY_DSN),
        });
      }

      if (url.pathname === '/api/request') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }

        const rawText = await readBoundedText(request, MAX_BODY_BYTES);
        if (rawText === null) {
          return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413);
        }

        let parsed: AppRequestPayload;
        try {
          parsed = JSON.parse(rawText) as AppRequestPayload;
        } catch {
          return jsonResponse({ ok: false, error: 'Invalid JSON submission.' }, 400);
        }

        // Silent honeypot filter for automated bots
        if (typeof parsed.website_url === 'string' && parsed.website_url.trim().length > 0) {
          const fakeRef = generateReference();
          console.log(JSON.stringify({ event: 'honeypot_filtered', reference: fakeRef }));
          return jsonResponse({ ok: true, reference: fakeRef }, 200);
        }

        const validated = validatePayload(parsed);
        if (!validated.ok) {
          return jsonResponse({ ok: false, error: validated.error }, 400);
        }

        const reference = generateReference();
        const jiraPayload = buildJiraWebhookBody(validated.data, reference);

        if (!env.JIRA_WEBHOOK_URL) {
          console.error(JSON.stringify({ event: 'jira_webhook_unconfigured', reference }));
          Sentry.captureMessage('Jira webhook URL is not configured on ncd-build', {
            level: 'error',
            tags: { pathway: validated.data.pathway, reference },
          });
          return jsonResponse(
            {
              ok: false,
              error: 'Our automated intake bridge is being finalised. Please email info@nursingcitizendevelopment.com in the meantime.',
            },
            503,
          );
        }

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'User-Agent': 'NCD-Build-Intake/1.0',
        };
        if (env.JIRA_WEBHOOK_TOKEN) {
          headers['X-Automation-Webhook-Token'] = env.JIRA_WEBHOOK_TOKEN;
        }

        try {
          const jiraResp = await fetch(env.JIRA_WEBHOOK_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify(jiraPayload),
          });

          // Drain/close response body safely without buffering unbounded payloads
          await jiraResp.body?.cancel();

          if (!jiraResp.ok) {
            console.error(
              JSON.stringify({
                event: 'jira_webhook_failed',
                reference,
                status: jiraResp.status,
                pathway: validated.data.pathway,
              }),
            );
            Sentry.captureMessage(`Jira Automation webhook returned HTTP ${jiraResp.status}`, {
              level: 'error',
              tags: {
                pathway: validated.data.pathway,
                reference,
                httpStatus: String(jiraResp.status),
              },
            });
            return jsonResponse(
              {
                ok: false,
                error: 'We could not log your request to our triage board right now. Please try again or email info@nursingcitizendevelopment.com.',
              },
              502,
            );
          }

          console.log(
            JSON.stringify({
              event: 'app_request_logged',
              reference,
              pathway: validated.data.pathway,
              needsSafetyGate: jiraPayload.needsSafetyGate,
            }),
          );

          return jsonResponse({ ok: true, reference }, 200);
        } catch (err) {
          console.error(
            JSON.stringify({
              event: 'jira_webhook_exception',
              reference,
              error: err instanceof Error ? err.message : String(err),
            }),
          );
          Sentry.captureException(err, {
            tags: { pathway: validated.data.pathway, reference },
          });
          return jsonResponse(
            {
              ok: false,
              error: 'Temporary connection issue while logging your request. Please try again shortly.',
            },
            502,
          );
        }
      }

      // Serve static NCD Blue assets with security headers
      const assetResponse = await env.ASSETS.fetch(request);
      const out = new Response(assetResponse.body, assetResponse);
      out.headers.set('X-Content-Type-Options', 'nosniff');
      out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      out.headers.set('X-Frame-Options', 'SAMEORIGIN');
      return out;
    },
  } satisfies ExportedHandler<Env>,
);
