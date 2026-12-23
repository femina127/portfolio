// Compact engineering highlights and the systems map.
// Each highlight is one real piece of shipped work, kept to two lines.

export const highlightTags = ['Payments', 'Data', 'Security', 'Architecture', 'DevOps', 'Product'];

export const highlights = [
  { tag: 'Payments', title: 'Refunds that respect settlement', body: 'Authorize.Net only refunds settled charges, so young refunds are queued with a delay and voids are settled explicitly.', source: 'DesiTicketWala' },
  { tag: 'Data', title: 'One revenue formula, two languages', body: 'Admin and vendor revenue share one formula expressed in SQL and PHP, guarded by a consistency test so reports can’t drift.', source: 'DesiTicketWala' },
  { tag: 'Architecture', title: 'A monorepo that kept old data alive', body: 'A morph map preserved ~57 legacy class names, so existing rows kept resolving after the namespace move.', source: 'DesiTicketWala' },
  { tag: 'Product', title: 'Tickets at print scale', body: 'Printed tickets composed on organiser artwork, rendered in size-aware chunks with overlap protection; one QR per event in combo tickets.', source: 'DesiTicketWala' },
  { tag: 'Security', title: 'Revocable sessions', body: 'JWTs carry a token version checked against the database, so any session can be revoked instantly.', source: 'CodeXP' },
  { tag: 'Security', title: 'Security-review fixes', body: 'Authenticated an internal webhook and closed an object-level access hole; added OTP rate limits and expiry.', source: 'Finance app backend' },
  { tag: 'Payments', title: 'Credit bureau integration', body: 'Credit-card data and utilisation from a bureau API, with queued report exports behind token-verified downloads.', source: 'Finance app backend' },
  { tag: 'Architecture', title: 'Offline demo mode', body: 'A coaching platform that demos with no cloud at all: local entitlements instead of Stripe, local storage instead of a CDN.', source: 'Chess coaching API' },
  { tag: 'Product', title: 'Puzzles from your own mistakes', body: 'A stateless service that turns a player’s Lichess games into puzzles with Stockfish, behind a fail-closed API-key guard.', source: 'Chess puzzle generator' },
  { tag: 'Product', title: 'Cash collection, end to end', body: 'Entry, listing, notifications and dashboard filters inside a multi-tenant monorepo; receipt PDFs hardened against missing assets.', source: 'Temple donation platform' },
  { tag: 'Data', title: 'Migrations for large tables', body: 'Chunked data migrations and report exports for a field-service API, plus API-key-protected endpoints for integrations.', source: 'Field-service API' },
  { tag: 'DevOps', title: 'Pipelines that ship', body: 'GitLab CI that lints, tests, builds images and deploys over SSH; commit hooks for formatting and conventional commits.', source: 'Several projects' },
  { tag: 'Product', title: 'Where it started', body: 'Order history, cancel, refund and return flows for buyers, sellers and admins — plus the mobile API for a Flutter app.', source: 'InspoShops' },
];

// Services I have wired into working code, grouped by what they do.
// `by` lists where each was used (case ids, or 'other').
export const systemProjects = [
  { id: 'desiticketwala', label: 'DesiTicketWala', hue: 'amber' },
  { id: 'school-erp', label: 'School ERP', hue: 'blue' },
  { id: 'codexp', label: 'CodeXP', hue: 'aqua' },
  { id: 'servify', label: 'Servify', hue: 'orchid' },
  { id: 'package-builder', label: 'Package Builder', hue: 'violet' },
  { id: 'other', label: 'Other work', hue: 'grey' },
];

export const systems = [
  { group: 'Payments', items: [
    { name: 'Stripe', by: ['desiticketwala', 'codexp'] },
    { name: 'Authorize.Net', by: ['desiticketwala'] },
    { name: 'Credit bureau API', by: ['other'] },
  ] },
  { group: 'AI & speech', items: [
    { name: 'OpenAI', by: ['codexp'] },
    { name: 'Groq', by: ['servify', 'package-builder'] },
    { name: 'Deepgram', by: ['servify'] },
    { name: 'Cartesia', by: ['servify'] },
    { name: 'Milvus', by: ['codexp'] },
  ] },
  { group: 'Messaging', items: [
    { name: 'ClerkChat SMS', by: ['desiticketwala'] },
    { name: 'SMTP mail', by: ['codexp', 'school-erp'] },
  ] },
  { group: 'Documents & files', items: [
    { name: 'Gotenberg', by: ['school-erp'] },
    { name: 'AWS S3', by: ['desiticketwala', 'school-erp'] },
    { name: 'Dompdf', by: ['desiticketwala'] },
  ] },
  { group: 'Domain data', items: [
    { name: 'seats.io', by: ['desiticketwala'] },
    { name: 'Ticketmaster', by: ['desiticketwala'] },
    { name: 'Google Places', by: ['desiticketwala'] },
    { name: 'Travelpayouts', by: ['package-builder'] },
    { name: 'Geoapify', by: ['package-builder'] },
    { name: 'OpenRouteService', by: ['package-builder'] },
    { name: 'Lichess', by: ['other'] },
  ] },
  { group: 'Platform & ops', items: [
    { name: 'Redis', by: ['school-erp'] },
    { name: 'Sentry', by: ['desiticketwala'] },
    { name: 'Docker', by: ['school-erp', 'codexp', 'servify', 'package-builder', 'other'] },
    { name: 'GitLab CI', by: ['desiticketwala', 'codexp', 'school-erp', 'other'] },
    { name: 'Coolify', by: ['servify'] },
  ] },
];
