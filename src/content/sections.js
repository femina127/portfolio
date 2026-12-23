// About, expertise, approach, experience and workflow content.

export const about = {
  title: 'Full-stack in range. Backend at the core.',
  lede:
    'I started out shipping features in Laravel — order flows, refunds, mobile APIs for an e-commerce marketplace. I learned early that a screen is only as trustworthy as the data and rules underneath it — so I learned to own both.',
  paragraph:
    'That curiosity became ownership. I stayed with one ticketing platform for two and a half years — from its first migration to a second country on a second payment gateway — while moving between PHP and Python, Laravel and FastAPI, and into applied AI.',
  // The problems that pulled me underneath the UI — each one solved in shipped code.
  questions: [
    { q: 'What if a webhook arrives twice?', a: 'Keep every delivery, process each event once.', ref: 'codexp', viz: 'dedupe', inject: 'Deliver the same webhook twice' },
    { q: 'What if two people confirm at once?', a: 'Lock the row. Return 409.', ref: 'desiticketwala', viz: 'lock', inject: 'Two buyers confirm the same seat' },
    { q: 'What if the voice agent says “booked” too early?', a: 'It can’t — not until the confirm tool returns.', ref: 'servify', viz: 'confirm', inject: 'Let the voice agent say “booked” early' },
    { q: 'What if the model invents a price?', a: 'It doesn’t get to — code does the math.', ref: 'package-builder', viz: 'reprice', inject: 'Let the model invent a hotel price' },
    { q: 'What if one school sees another’s data?', a: 'Separate databases. Tested.', ref: 'school-erp', viz: 'tenants', inject: 'Query school B from school A' },
  ],
};

export const expertise = [
  {
    id: 'backend',
    title: 'Backend Engineering',
    line: 'Service layers, queues, schedulers and APIs that several clients depend on at once.',
    skills: ['PHP 8', 'Laravel 5.6 → 13', 'Python', 'FastAPI', 'NestJS', 'REST API design', 'Queues & jobs', 'Event listeners', 'Schedulers'],
    proof: 'One Laravel codebase serving admin, organiser, public, mobile, kiosk and scanner APIs at once.',
    projects: ['desiticketwala', 'codexp', 'school-erp', 'servify', 'package-builder'],
  },
  {
    id: 'payments',
    title: 'Payments & Integrations',
    line: 'Gateways, webhooks, reconciliation and third-party APIs that fail in creative ways.',
    skills: ['Stripe (Checkout, Subscriptions, webhooks)', 'Authorize.Net', 'Refunds & voids', 'seats.io', 'SMS providers', 'Credit bureau API', 'Speech & LLM APIs'],
    proof: 'Two gateways behind one interface; idempotent webhook pipelines on two separate products.',
    projects: ['desiticketwala', 'codexp', 'servify', 'package-builder'],
  },
  {
    id: 'data',
    title: 'Databases & Data Modelling',
    line: 'Schemas that encode business rules — and migrations that respect data already in production.',
    skills: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Milvus (vector)', 'Eloquent', 'SQLAlchemy', 'Prisma', 'Alembic'],
    proof: 'A vendor ledger and one revenue formula verified in SQL and PHP; Alembic adopted on a live schema.',
    projects: ['desiticketwala', 'codexp', 'school-erp', 'servify', 'package-builder'],
  },
  {
    id: 'architecture',
    title: 'Architecture & Multi-tenancy',
    line: 'Boundaries that let a codebase grow into new regions, tenants and teams.',
    skills: ['Monorepos & shared packages', 'Database-per-tenant', 'Interface-driven integrations', 'Concurrency control', 'RBAC'],
    proof: 'Extracted a production app into a shared core for two regional portals; designed database-per-tenant isolation.',
    projects: ['desiticketwala', 'school-erp'],
  },
  {
    id: 'infra',
    title: 'Cloud, DevOps & Automation',
    line: 'Repeatable builds, scripted deployments and the guardrails that keep main green.',
    skills: ['Docker & Compose', 'GitLab CI/CD', 'AWS', 'GCP', 'Coolify', 'Envoy deploys', 'Husky · commitlint · Pint', 'Pest · Larastan · Playwright'],
    proof: 'Wrote CI/CD pipelines that build images, push to a registry and deploy over SSH; containerised every recent project.',
    projects: ['desiticketwala', 'codexp', 'school-erp', 'servify', 'package-builder'],
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    line: 'Enough frontend to ship the whole feature, not just the endpoint.',
    skills: ['JavaScript', 'TypeScript', 'React 19', 'Next.js', 'Tailwind', 'Blade', 'TanStack Query', 'Leaflet maps'],
    proof: 'Built the React booking app for Servify and the itinerary and map workspace for the package builder.',
    projects: ['desiticketwala', 'servify', 'package-builder'],
  },
  {
    id: 'ai',
    title: 'Applied AI & AI-assisted Engineering',
    line: 'LLMs as components with contracts — and AI agents as a disciplined part of the build.',
    skills: ['RAG (hybrid retrieval)', 'Tool calling', 'Voice agents', 'Structured outputs', 'Guardrails', 'Claude Code', 'Cursor', 'Windsurf', 'MCP'],
    proof: 'LLM planners bounded to three calls; a voice agent that confirms only through a tool; an agent-orchestrated build with review gates.',
    projects: ['codexp', 'school-erp', 'servify', 'package-builder'],
  },
];

// Code sketches are simplified from the real implementations (names shortened, details omitted).
export const principles = [
  {
    title: 'Own it end to end',
    body: 'I take a product from schema to screen to deploy — and stay for the bug reports.',
    example: 'Servify, alone: the booking backend, the voice agent, the React app and the deployment.',
    ref: 'servify',
    file: 'servify — what I owned',
    lang: 'log',
    code: `backend   slots · conflicts · technician assignment · OTP
agent     flow graph · 1–3 tools per step · two-strike recovery
web       React 19 · Vite · TanStack Query
data      PostgreSQL 16 · Async SQLAlchemy · Alembic
deploy    Docker · Coolify
owner     me — schema to screen to deploy`,
  },
  {
    title: 'Architecture before implementation',
    body: 'Write down the data model, the boundaries and the failure modes first. Code is cheaper to change on paper.',
    example: 'An architecture spec, a full data model and 42 reviewed plans before the first feature commit.',
    ref: 'school-erp',
    file: 'school-erp/docs',
    lang: 'tree',
    code: `docs/
├── specs/production-architecture.md
├── plans/                 # 42 plans · ~511 tasks
├── design/DATA-MODEL.md   # every central table
├── DECISIONS.md           # dated decision log
└── reviews/plan-review.md # 156 findings → all fixed`,
  },
  {
    title: 'Assume the network lies',
    body: 'Webhooks arrive late, twice, out of order — or not at all. Design for that on day one.',
    example: 'Signature checks, persisted deliveries, de-duplication and reconciliation on two payment stacks.',
    ref: 'codexp',
    file: 'WebhookController.php',
    lang: 'php',
    code: `public function handle(Request $request)
{
    $this->gateway->verifySignature($request);   // HMAC-SHA512
    WebhookNotification::create($payload);       // keep every delivery

    if ($this->alreadyProcessed($txnId, $status)) {
        return response()->noContent();          // retries are harmless
    }

    $this->bookings->complete($txnId);
}`,
  },
  {
    title: 'Make correctness structural',
    body: 'Don’t rely on people remembering rules — encode them in locks, constraints, types and tests.',
    example: 'Row and advisory locks, optimistic versions, integer money, one revenue formula checked in SQL and PHP.',
    ref: 'desiticketwala',
    file: 'CheckoutController.php',
    lang: 'php',
    code: `DB::transaction(function () use ($id) {
    $booking = Booking::whereKey($id)
        ->lockForUpdate()
        ->first();

    if (! $booking->isPending()) {
        abort(409);        // a concurrent confirmation won
    }

    $this->complete($booking);
});`,
  },
  {
    title: 'Let the model suggest, let code decide',
    body: 'A language model is great at intent and wording. Prices, budgets and anything that must add up belong to code.',
    example: 'The AI Package Builder moved search, prices, budgets and repairs out of the model — at most three model calls per package.',
    ref: 'package-builder',
    file: 'package-builder — final design',
    lang: 'log',
    code: `model   understand the request · compose · refine
code    search · prices · budgets · repair · days by geography
calls   at most 3 model calls per package
check   a validator re-prices every line in Python
result  no hallucinated hotel or over-budget package can ship`,
  },
];

export const experience = {
  title: 'Software Engineer',
  org: 'AtliQ Technologies',
  period: 'Jul 2023 — Present',
  summary:
    'Backend-focused engineer on client products across ticketing, e-commerce, fintech, compliance, education and applied AI — usually as the owner of a product’s backend, its integrations and its path to production.',
  phases: [
    {
      year: '2026',
      title: 'Platforms & applied AI',
      points: [
        'Architecting and building a multi-tenant school ERP as sole engineer, with an AI-orchestrated delivery workflow.',
        'Owned subscriptions, Stripe billing and the Venue Checker backend for CodeXP.',
        'Built an AI voice booking agent and an LLM travel planner as proofs of concept.',
        'Hardened DesiTicketWala’s money paths: partial refunds, a single revenue formula, terms versioning, feature tests.',
        'Credit-bureau integration and security-review fixes on a finance app backend.',
      ],
    },
    {
      year: '2025',
      title: 'Scaling DesiTicketWala',
      points: [
        'Combo events with per-event QR codes and printed-ticket PDFs.',
        'Moved SMS to a new provider behind an interface; added Authorize.Net reconciliation and void handling.',
        'Extracted the platform into a monorepo and launched a Canada portal on Stripe.',
      ],
    },
    {
      year: '2024',
      title: 'DesiTicketWala, from the first table',
      points: [
        'Database design, checkout and booking APIs, fees, cancellations and refunds.',
        'QR and physical tickets, vendor ledger and weekly payout reports, kiosk and scanner APIs, seats.io seating.',
        'Billable-hours and reporting features on a field-service operations API.',
      ],
    },
    {
      year: '2023',
      title: 'Full-stack foundations',
      points: [
        'Order, refund and return flows plus the mobile API for the InspoShops marketplace.',
        'Task, billable-hours and export features on a field-service operations API.',
      ],
    },
  ],
  // The facts row under the career path: each one a label, a value and a note.
  meta: [
    { k: 'Role', v: 'Software Engineer · AtliQ Technologies · Jul\u00a02023\u00a0—\u00a0Present', note: 'Before that: web development intern at Suven Consultants, 2022.' },
    { k: 'Education', v: 'B.E. Information Technology · CGPA 9.30', note: 'Sardar Vallabhbhai Patel Institute of Technology, 2019\u00a0—\u00a02023' },
    { k: 'Hackathons', v: 'A rental e-commerce platform and a resource-allocation system with forecasting', note: 'AtliQ Technologies internal hackathons' },
  ],
};

export const workflow = {
  title: 'How I work with AI',
  lead:
    'I use AI agents the way I’d use a very fast pair: to move quicker where I already know what correct looks like. The judgment — what to build, how it can fail, whether it’s done — stays with me.',
  steps: [
    { n: '01', title: 'Specify', body: 'Architecture, data model and constraints are written down and versioned before any code exists.' },
    { n: '02', title: 'Plan', body: 'Work is broken into small, testable tasks — and the plans themselves get reviewed for bugs.' },
    { n: '03', title: 'Build test-first', body: 'Agents implement against failing tests; tenancy, auth and money get the strongest models.' },
    { n: '04', title: 'Review adversarially', body: 'A separate reviewer attacks cross-tenant access, authorisation order, races and money edge cases.' },
    { n: '05', title: 'Ship & record', body: 'CI gates, a demo, then a dated decision log and a lessons file so the next session starts smarter.' },
  ],
  // The agent team defined for the school ERP build (.claude/agents).
  agents: [
    { name: 'planner', model: 'Opus', role: 'Writes the next sub-plan from the spec and roadmap', tier: 'high' },
    { name: 'implementer', model: 'Sonnet', role: 'Builds normal-risk tasks, test-first', tier: 'mid' },
    { name: 'implementer-core', model: 'Opus', role: 'Builds high-risk tasks: tenancy, login, permissions, money', tier: 'high' },
    { name: 'reviewer', model: 'Sonnet', role: 'Reviews each task against its plan, for quality and safety', tier: 'mid' },
    { name: 'deep-reviewer', model: 'Opus', role: 'Attacks high-risk work: cross-tenant, auth order, races, money', tier: 'high' },
    { name: 'tester', model: 'Sonnet', role: 'Runs full suites with coverage and end-to-end tests', tier: 'mid' },
    { name: 'demo-preparer', model: 'Haiku', role: 'Keeps the demo seed and guide current', tier: 'low' },
  ],
  commands: ['/next', '/build-task', '/merged', '/handoff', '/write-plan'],
  tools: ['Claude Code', 'Cursor', 'Windsurf', 'Antigravity', 'Replit', 'Postman', 'Jira'],
  // Grouped by issuer, newest first. Every link is the issuer's own verification
  // page; Codebasics IDs are the certificate numbers printed on each PDF (CB-…).
  certifications: [
    {
      issuer: 'Anthropic Academy',
      items: [
        { title: 'Claude Code in Action', date: 'May 2026', url: 'https://verify.skilljar.com/c/tacytzgnefb7' },
        { title: 'Introduction to Model Context Protocol', date: 'May 2026', url: 'https://verify.skilljar.com/c/2tr57ehpumkb' },
        { title: 'Claude with the Anthropic API', date: 'May 2026', url: 'https://verify.skilljar.com/c/tsa5jnzvf2n2' },
        { title: 'Introduction to Agent Skills', date: 'Apr 2026', url: 'https://verify.skilljar.com/c/xetp2rhpckar' },
      ],
    },
    {
      issuer: 'Codebasics',
      items: [
        { title: 'Deep Learning: Beginner to Advanced', date: 'Aug 2026', url: 'https://codebasics.io/certificate/CB-85-47394' },
        { title: 'SQL for Data Science', date: 'Jun 2026', url: 'https://codebasics.io/certificate/CB-82-47394' },
        { title: 'Gen AI to Agentic AI with Business Projects', date: 'Jun 2026', url: 'https://codebasics.io/certificate/CB-90-47394' },
        { title: 'Mastering Communication & Stakeholder Management', date: 'Apr 2026', url: 'https://codebasics.io/certificate/CB-100-47394' },
        { title: 'SQL Beginner to Advanced for Data Professionals', date: 'Oct 2024', url: 'https://codebasics.io/certificate/CB-50-47394' },
        { title: 'Python: Beginner to Advanced for Data Professionals', date: 'Sep 2024', url: 'https://codebasics.io/certificate/CB-48-47394' },
      ],
    },
  ],
};

// The home page's stack section: one request through every layer I work in.
// Lines and skills are taken from the expertise areas above, without project names.
export const stackLayers = [
  { k: 'ui', label: 'Interface', line: 'Enough frontend to ship the whole feature, not just the endpoint.', skills: ['React 19', 'Next.js', 'Vue.js', 'TypeScript', 'Tailwind', 'Blade', 'TanStack Query', 'Leaflet maps'] },
  { k: 'api', label: 'API', line: 'Service layers, queues, schedulers and APIs that several clients depend on at once.', skills: ['PHP 8', 'Laravel', 'Python', 'FastAPI', 'Node.js · Fastify', 'NestJS', 'REST API design', 'Queues & jobs'] },
  { k: 'int', label: 'Integrations', line: 'Gateways, webhooks, reconciliation and third-party APIs that fail in creative ways.', skills: ['Stripe', 'Authorize.Net', 'Webhooks', 'Refunds & voids', 'NetSuite', 'Google Sheets API', 'SMS providers', 'Speech & LLM APIs'] },
  { k: 'data', label: 'Data', line: 'Schemas that encode business rules — and migrations that respect data already in production.', skills: ['MySQL', 'PostgreSQL', 'Redis', 'MongoDB', 'pgvector · Milvus', 'Alembic · Prisma', 'Scraping & ingestion'] },
  { k: 'ai', label: 'AI', line: 'LLMs as components with contracts — and AI agents as a disciplined part of the build.', skills: ['OpenAI · Claude · Gemini', 'RAG (hybrid retrieval)', 'Tool calling', 'Voice agents', 'Structured outputs', 'Guardrails', 'MCP'] },
  { k: 'ship', label: 'Ship', line: 'Repeatable builds, scripted deployments and the guardrails that keep main green.', skills: ['Docker', 'GitLab CI/CD', 'AWS', 'GCP · Cloud Run', 'Coolify', 'Pest · PHPUnit · Playwright'] },
];

// The home page's career path: responsibility growing year by year.
// `more` adds a link after a step's text (its href is relative to the home page).
// Drawn from the experience phases above; project details live on project pages.
export const path = [
  { year: '2023', title: 'Shipping features', body: 'Joined as an intern, full-time from July: order, refund and return flows and mobile APIs, in Laravel.' },
  { year: '2024', title: 'Owning a platform', body: 'Primary backend engineer on a production platform — from its first database table.' },
  { year: '2025', title: 'Architecture & scale', body: 'From features to systems: integrations behind interfaces, a shared core, scheduled reconciliation.' },
  { year: '2026', title: 'Leading, with AI', body: 'Sole engineer and technical lead on a new SaaS, with AI agents in the workflow. Across the team: code reviews, mentoring, onboarding.',
    more: { label: 'How I build with AI agents', href: 'projects/school-erp/#built' } },
];

// The closing span. Each "bring me" line points at the case study that proves
// it, in the case study's own words (see work.js).
export const contactPitch = {
  lead: 'Hiring for full-stack or backend engineering? Bring me the part of your product that can’t be wrong.',
  label: 'I’ve built these before',
  bring: [
    { ref: 'desiticketwala', title: 'Money that has to add up', line: 'Refunds and payment callbacks that arrive late, twice or never.' },
    { ref: 'school-erp', title: 'Data that must never mix', line: 'A school group where each school’s data lives in its own database.' },
    { ref: 'package-builder', title: 'AI you can trust with prices', line: 'The model suggests; every total and budget check runs in code.' },
  ],
};
