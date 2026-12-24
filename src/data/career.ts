/**
 * The home page chart and the journey page both read this file.
 * `level` is the widest scope of work reached by that month. It is a category, not a score.
 */
export const levels = [
  { id: 1, name: 'Training and first cases' },
  { id: 2, name: 'Complex customer cases' },
  { id: 3, name: 'My own automation tools' },
  { id: 4, name: 'T3X, built by two engineers' },
  { id: 5, name: 'Production platform' },
] as const;

export interface CareerEvent { title: string; text: string; href?: string; linkText?: string }
export interface Month { key: string; label: string; level: number; events?: CareerEvent[] }

export const months: Month[] = [
  { key: '2025-08', label: 'Aug 2025', level: 1, events: [{ title: 'Joined Enphase Energy', text: 'Started as Engineer 1, Technical Support, helping North American solar customers by phone and email. First new graduate on the team to pass the final training mock exam at the first attempt.' }] },
  { key: '2025-09', label: 'Sep 2025', level: 1 },
  { key: '2025-10', label: 'Oct 2025', level: 1, events: [{ title: 'Recognised by support leadership', text: 'For finding a workaround the wider support team could use in its customer emails.' }] },
  { key: '2025-11', label: 'Nov 2025', level: 1, events: [{ title: 'Wall of Fame', text: 'Named on the Enphase support Wall of Fame, three months after joining.' }] },
  { key: '2025-12', label: 'Dec 2025', level: 2, events: [{ title: 'Employee of the Month', text: 'Named “The Unstoppable Rookie”. Working independently on complex cases within 120 days, and closing 2025 with 1,600+ calls and emails handled at 97.99% first-call resolution.' }] },
  { key: '2026-01', label: 'Jan 2026', level: 2 },
  { key: '2026-02', label: 'Feb 2026', level: 2 },
  { key: '2026-03', label: 'Mar 2026', level: 2 },
  { key: '2026-04', label: 'Apr 2026', level: 2 },
  { key: '2026-05', label: 'May 2026', level: 2 },
  { key: '2026-06', label: 'Jun 2026', level: 2 },
  { key: '2026-07', label: 'Jul 2026', level: 3, events: [{ title: 'Moved to Tier 3, and shipped COO Mail Forge', text: 'Became a Tier 3 Technical Support Engineer after 11 months. The same month I finished my first full tool, which automates ownership-transfer emails and account updates.', href: '/work/coo-mail-forge/', linkText: 'Read about COO Mail Forge' }] },
  { key: '2026-08', label: 'Aug 2026', level: 3 },
  { key: '2026-09', label: 'Sep 2026', level: 4, events: [{ title: 'Special Recognition Award for EnSmart T3X', text: 'For the diagnostics and recovery platform I develop with one colleague. I also made my first contributions to EnSmart Hub this month.', href: '/work/ensmart-t3x/', linkText: 'Read the T3X case study' }] },
  { key: '2026-10', label: 'Oct 2026', level: 5, events: [{ title: 'EnSmart Hub went live', text: 'The production web platform opened to support teams with my bulk case actions in it. In T3X, I integrated a new triage engine and built the Orbit toolkit.', href: '/work/ensmart-hub/', linkText: 'Read the Hub case study' }] },
  { key: '2026-11', label: 'Nov 2026', level: 5, events: [{ title: 'Ten production bugs, 55 regression tests', text: 'Traced ten reported Hub bugs to their causes, fixed them, and wrote regression tests for eight of them.', href: '/work/ensmart-hub/#debugging', linkText: 'See what broke and why' }] },
  { key: '2026-12', label: 'Dec 2026', level: 5, events: [{ title: 'Human approval in battery recovery', text: 'Added a T3X pipeline step that finds affected batteries, and a gate that stops for human review before firmware goes to any battery in a non-standard state.', href: '/work/ensmart-t3x/#approval', linkText: 'See how approval works' }] },
];

export const roles = [
  {
    title: 'Tier 3 Technical Support Engineer',
    org: 'Enphase Energy, Bengaluru',
    period: 'Jul 2026 to present',
    lead: 'The hardest support cases, and the tools that make them easier.',
    points: [
      'Automate product troubleshooting, new-product support and fleet-level recovery for solar gateways, batteries and microinverters.',
      'Co-develop EnSmart T3X with one colleague, and contribute features, fixes and tests to EnSmart Hub.',
      'Work with the Diagnostic Services tools team, applied AI leadership and support teams across the US, India and EMEA.',
    ],
  },
  {
    title: 'Engineer 1, Technical Support',
    org: 'Enphase Energy, Bengaluru',
    period: 'Aug 2025 to Jul 2026',
    lead: 'Where I learned how the products fail in real homes. That product knowledge and debugging practice is what my tools are built on.',
    points: [
      'Handled 1,600+ North American solar calls and emails in 2025 with 97.99% first-call resolution.',
      'Had zero customer escalations caused by handling errors, and scored 100% in every quarterly assessment that year.',
      'Resolved new cases in 0.3 days on average in the last quarter of 2025.',
      'Was recognised as a top user of the in-house AI support tools, with 1,500 chatbot and 500 virtual assistant sessions in 2025.',
    ],
  },
  {
    title: 'AI DevOps Engineer Intern, team lead',
    org: 'IBM, VTU internship',
    period: 'Oct 2024 to Mar 2025',
    lead: 'Software delivery with security checks built into the pipeline.',
    points: ['Led a team that automated the secure deployment of OrthoSecure, a dental practice management system.'],
  },
] as const;

/** The home page tells this as one picture: 1,600 blocks, one for each customer contact in 2025. */
export const stages = [
  { id: 'support', name: 'Customer support', when: 'Aug 2025 to Jul 2026', title: '1,600+ problems, one at a time',
    text: 'Each block is one customer call or email I handled in 2025. First-call resolution was 97.99%, with zero escalations caused by handling errors.',
    alt: 'About sixteen hundred small blocks scattered across a floor, each at its own angle, a few of them red.' },
  { id: 'tier3', name: 'Tier 3', when: 'Since Jul 2026', title: 'The hard ones, taken apart',
    text: 'After 11 months I became a Tier 3 Technical Support Engineer. The job is no longer to answer a case but to open it up until the cause shows.',
    alt: 'The same blocks stacked into one large block that has opened into four layers, with a single red cube exposed in the middle.' },
  { id: 'automation', name: 'AI automation and software', when: 'Now, within my Tier 3 role', title: 'One fix that reaches all of them',
    text: 'I co-develop EnSmart T3X and contribute to EnSmart Hub, so a fix worked out once can run across many devices. My title is still Tier 3. This is the work I do in it.',
    alt: 'The same blocks in one ordered grid, turning green in a wave that spreads from the centre.' },
] as const;
