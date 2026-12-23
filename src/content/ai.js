// The AI chapter: philosophy, the trust-boundary explorer and the delivery pipeline.
// Sources: package_builder case study (iterations), booking_platform (voice agent),
// school-erp/.claude (agents, commands, settings) and its docs.

export const aiStatement = {
  generated: 'AI can generate code.',
  judged: 'Judgement decides what ships.',
  lead:
    'I treat models as fast, fallible collaborators. They draft, explore and implement; I decide where they are allowed to act — and I make the system prove they were right.',
};

// "Where the line goes": what the model is trusted with vs. what code guarantees,
// before and after the decision that moved the line. Item ids are stable so the
// UI can animate an item across the boundary.
export const boundaries = [
  {
    id: 'package-builder',
    title: 'LLM proposes, code disposes',
    kicker: 'AI Package Builder · travel planning',
    before: {
      label: 'Iteration 1 · agentic loop',
      model: ['intent', 'search', 'compose', 'price', 'edits'],
      code: [],
      outcome: 'Demoed well, failed structurally: invented hotels, totals that didn’t add up (over budget in roughly one build in five), 15+ model round-trips, and months of free-tier quota burned in hours.',
    },
    after: {
      label: 'Final · prefetch, then compose',
      model: ['intent', 'compose', 'edits'],
      code: ['search', 'price', 'budget', 'repair', 'cluster'],
      outcome: 'At most three model calls per package, a manual edit costs zero, and an over-budget package or a hallucinated hotel can no longer ship.',
    },
    items: {
      intent: { label: 'Understand the request', note: '“7 days in Bali under $1,800 for two” → a typed request' },
      search: { label: 'Decide what to search', note: 'Now: code prefetches once through a two-layer cache' },
      compose: { label: 'Compose the package', note: 'Now: selects from real shortlists by ID only' },
      price: { label: 'Prices & totals', note: 'Now: a validator re-prices everything in Python' },
      edits: { label: 'Refinements', note: 'Now: emits a typed edit plan; code applies it surgically' },
      budget: { label: 'Budget envelopes', note: 'Split per category; cheapest viable flight locked first' },
      repair: { label: 'Repair ≤ 2, then shrink', note: 'Bounded retries with a deterministic fallback' },
      cluster: { label: 'Days by geography', note: 'Hotel-anchored k-means with fixed seeding' },
    },
    quote: 'If you can write down every valid outcome as a checklist, build a workflow. If you can only write down the goal, build an agent.',
    quoteSource: 'The heuristic from the package builder’s design notes',
  },
  {
    id: 'servify',
    title: 'No confirmation without proof',
    kicker: 'Servify · AI voice booking agent',
    before: {
      label: 'First version · free to speak',
      model: ['converse', 'intent', 'confirm'],
      code: ['slots', 'assign', 'recover'],
      outcome: 'In testing, the model sometimes told callers a booking was confirmed before the system had made it.',
    },
    after: {
      label: 'Hardened · tool-gated',
      model: ['converse', 'intent'],
      code: ['slots', 'assign', 'confirm', 'recover'],
      outcome: 'The confirmation step may not say “booked” or read a reference until the confirm tool has actually returned. Each step exposes only one to three tools.',
    },
    items: {
      converse: { label: 'Hold the conversation', note: 'Natural speech in, natural speech out' },
      intent: { label: 'Work out what the caller wants', note: 'Book, reschedule or cancel' },
      confirm: { label: 'Announce the booking', note: 'Now: only after the confirm tool returns' },
      slots: { label: 'Slots & conflicts', note: '30-minute slots, overlap checks, alternatives on 409' },
      assign: { label: 'Technician assignment', note: 'Least-busy qualified technician' },
      recover: { label: 'End the call safely', note: 'Two infrastructure errors → apologise and hang up' },
    },
  },
];

// How the School ERP is built with an AI agent team (.claude/agents + commands).
export const pipeline = [
  {
    key: 'specify',
    title: 'Specify',
    agents: [],
    ai: 'Nothing yet. Before any agent writes a line, the hard decisions are made by a person.',
    me: 'Architecture, central data model, tenancy, money and time rules — written down and versioned first.',
    proof: 'A production architecture spec and a dated decision log, kept from day one.',
  },
  {
    key: 'plan',
    title: 'Plan',
    agents: [{ name: 'planner', model: 'Opus' }],
    ai: 'Drafts each sub-plan from the roadmap: tasks, the files they touch, risk lanes, decisions it made.',
    me: 'I review every plan before a single task can start.',
    proof: '42 plans · about 511 tasks',
  },
  {
    key: 'pressure-test',
    title: 'Pressure-test',
    agents: [{ name: '11 parallel reviewers', model: '' }],
    ai: 'Eleven reviewers, one per group of plans, hunt for bugs in the plans themselves. One found that a fresh idempotency key per call meant a double-click would create two records.',
    me: 'I accept, reject or rework each finding before build.',
    proof: '156 findings (38 high) — fixed on paper, where they were cheapest',
  },
  {
    key: 'build',
    title: 'Build test-first',
    agents: [
      { name: 'implementer', model: 'Sonnet' },
      { name: 'implementer-core', model: 'Opus' },
    ],
    ai: 'Implements one task at a time against failing tests. /next suggests the task that unblocks the most others — never two that edit the same files.',
    me: 'I set the risk lane: tenancy, login, permissions and money go to the strongest model.',
    proof: '~1,200 Pest tests · an 80% coverage gate in CI',
  },
  {
    key: 'attack',
    title: 'Attack it',
    agents: [
      { name: 'reviewer', model: 'Sonnet' },
      { name: 'deep-reviewer', model: 'Opus' },
    ],
    ai: 'A separate reviewer checks every task against its plan; a deep reviewer attacks high-risk work for cross-tenant access, auth order, races and money.',
    me: 'I decide what ships.',
    proof: '8 race scripts that hammer the code with real concurrent processes',
  },
  {
    key: 'ship',
    title: 'Ship & hand off',
    agents: [
      { name: 'tester', model: 'Sonnet' },
      { name: 'demo-preparer', model: 'Haiku' },
    ],
    ai: 'Runs full suites with coverage and end-to-end tests; keeps the demo data and guide current.',
    me: '/handoff writes a HANDOFF.md so any session — or any person — can pick up exactly where work stopped.',
    proof: 'Project settings deny agents access to secrets and .env files',
  },
];

// Smaller, concrete pieces of AI tooling and learning.
export const aiExtras = {
  tooling: [
    {
      title: 'A skill that writes the showcase',
      body: 'A Claude Code skill I wrote that turns a working proof of concept into publish-ready website content: it drives the running app with Playwright to capture real screens, renders data-driven illustrations and writes the page.',
      tag: 'Claude Code skill',
    },
    {
      title: 'Slash commands as process',
      body: '/write-plan, /next, /build-task, /merged and /handoff encode the delivery process, so every session follows the same gates instead of improvising.',
      tag: 'School ERP',
    },
    {
      title: 'Retrieval that respects the question',
      body: 'For CodeXP’s assistant, questions that name a clause are matched to that clause directly before hybrid keyword + vector search — so answers cite the right passage, not a neighbour.',
      tag: 'RAG · CodeXP',
    },
  ],
  tools: ['Claude Code', 'Cursor', 'Windsurf', 'Antigravity', 'MCP'],
};

// The equation in the AI section: switch a term off and see what you get.
// Every consequence below is drawn from the projects above, not invented.
export const equation = {
  terms: [
    { id: 'human', k: 'me', label: 'Judgement' },
    { id: 'eng', k: 'code', label: 'Engineering' },
    { id: 'ai', k: 'agents', label: 'AI' },
  ],
  results: {
    all: {
      out: 'Software that holds',
      why: 'Agents bring the volume, engineering brings the structure, and I decide what ships. On the School ERP that meant 42 reviewed plans, ~1,200 tests and an 80% coverage gate in CI.',
    },
    ai: {
      out: 'Correct, but slow',
      why: 'The same judgement and the same rules — but every plan, every review and every test written by hand.',
    },
    human: {
      out: 'Fast, and confidently wrong',
      why: 'What happened before I moved the line: the package builder invented hotels and went over budget in roughly one build in five, and the voice agent told callers “booked” before a booking existed.',
    },
    eng: {
      out: 'Plausible, but unproven',
      why: 'No validator re-pricing in Python, no tool gate on “booked”, no race scripts: nothing makes the system prove the model was right.',
    },
    many: {
      out: 'Nothing worth shipping',
      why: 'Switch a term back on.',
    },
  },
};
