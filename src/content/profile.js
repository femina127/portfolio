// Personal details and site-wide settings.
// Every value here was verified from local sources (git history, certificates).
// Leave a field empty ('' or null) to hide it from the page.

export const profile = {
  name: 'Femina Suma',
  firstName: 'Femina',
  lastName: 'Suma',
  initials: 'FS',
  role: 'Full-Stack Software Engineer',
  focus: 'Full-Stack · Backend · AI',
  since: 2023,

  headline: {
    lines: [
      [{ t: 'I build the parts' }],
      [{ t: 'of a product that' }],
      [{ t: 'can’t afford', em: true }],
      [{ t: 'to be wrong.' }],
    ],
    plain: 'I build the parts of a product that can’t afford to be wrong.',
  },

  // Used for structured data (the hero shows the track record instead).
  intro:
    'I’m a full-stack engineer with a strong backend core: the interface, the API and the data model underneath. I build with AI — and build AI into products — without ever handing it the parts that must be right. Since 2023 I’ve shipped a production ticketing platform, multi-tenant SaaS and AI products for clients in the US, Canada and the UK, and owned them from the first migration to production.',

  currently: 'Currently building a multi-tenant school ERP, end to end.',

  // Contact channels. Add your details here and they appear automatically
  // in the contact section and the 30-second summary.
  contact: {
    email: 'feminasuma@gmail.com',
    linkedin: 'https://www.linkedin.com/in/femina127',
  },

  // Path (inside /public) to the résumé PDF. Built by `npm run resume` from
  // resume/resume.html — the public copy has no phone number. '' hides it.
  resume: 'Femina-Suma-Resume.pdf',

  employer: 'AtliQ Technologies',
};

// The hero's track record: outcomes and recognition, never volume counts.
export const stats = [
  { value: '4×', label: 'Performer of the Quarter' },
  { value: '100%', label: 'on-time delivery' },
  { value: '60%', label: 'faster deployments' },
  { value: '40–50%', label: 'better Core Web Vitals' },
];

// The 30-second version for busy readers.
export const tldr = {
  who: 'Full-stack software engineer with a strong backend core, shipping production software for clients in the US, Canada and the UK since 2023 — 4× Performer of the Quarter.',
  bestAt: ['Payments, webhooks & reconciliation', 'APIs and data models that encode business rules', 'Multi-tenant SaaS architecture', 'Building with AI — and building AI into products — with code in charge'],
  // Each proof tile leads with one of the project's verified facts (index into its facts).
  proof: [
    { ref: 'desiticketwala', fact: 0, v: 'Primary backend engineer on a production ticketing platform; built its US/Canada split behind one payment interface.' },
    { ref: 'school-erp', fact: 0, v: 'Sole engineer and technical lead on a database-per-tenant SaaS, with an 80% coverage gate in CI.' },
    { ref: 'codexp', fact: 2, v: 'Owned Stripe subscriptions, idempotent webhooks, quotas and migrations for a paid AI product.' },
    { ref: 'package-builder', fact: 0, v: 'Primary engineer on an LLM trip planner where every price, total and budget check runs in code.' },
  ],
  stack: ['PHP · Laravel', 'Python · FastAPI', 'MySQL · PostgreSQL', 'Docker · GitLab CI', 'React · Next.js'],
};
