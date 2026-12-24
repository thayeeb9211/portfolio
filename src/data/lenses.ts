import type { Lens } from './types';

/** The home page re-sorts the same true evidence for each kind of role. */
export const lenses: { id: Lens; label: string; lead: string; evidence: { claim: string; detail: string; href: string; source: string }[] }[] = [
  {
    id: 'ai', label: 'AI automation',
    lead: 'I connect assistants to real tools, and decide what they may not do alone.',
    evidence: [
      { claim: 'Gave an assistant working tools', detail: 'Built the Orbit toolkit and exposed it through the Model Context Protocol, so the T3X assistant can call it directly.', href: '/work/ensmart-t3x/#ai', source: 'EnSmart T3X' },
      { claim: 'Put a person in charge of risky steps', detail: 'Added an approval gate that stops battery recovery for human review before firmware is sent.', href: '/work/ensmart-t3x/#approval', source: 'EnSmart T3X' },
      { claim: 'Cut a repetitive task by 44%', detail: 'Automated ownership-transfer emails and account updates, from 4.5 minutes a case to 2.5 by internal analysis.', href: '/work/coo-mail-forge/', source: 'COO Mail Forge' },
      { claim: 'Automated sign-in, including MFA', detail: 'Used Playwright to drive single sign-on while the engineer keeps the final approval.', href: '/work/ensmart-hub/', source: 'EnSmart Hub' },
    ],
  },
  {
    id: 'software', label: 'Software engineering',
    lead: 'I build Python backends and tools that people use at work every day.',
    evidence: [
      { claim: 'Shipped backend features to production', detail: 'Wrote the bulk case action service for a FastAPI platform used daily by 50+ engineers, covering 270 queues and 1,100+ owners.', href: '/work/ensmart-hub/#contributions', source: 'EnSmart Hub' },
      { claim: 'Co-developed a platform with one other engineer', detail: 'EnSmart T3X brings diagnosis, fleet recovery and case work into one Windows application.', href: '/work/ensmart-t3x/', source: 'EnSmart T3X' },
      { claim: 'Made lookups three to five times faster', detail: 'Turned eight requests in a row into three parallel batches.', href: '/work/coo-mail-forge/#challenges', source: 'COO Mail Forge' },
      { claim: 'Built for the browser too', detail: 'A React and Firestore prototype with live chat, role-based views and PDF reports.', href: '/work/smehelp/', source: 'SMEHelp' },
    ],
  },
  {
    id: 'test', label: 'Test automation',
    lead: 'I find the cause, fix it, and write tests that catch it if it comes back.',
    evidence: [
      { claim: 'Wrote 55 regression tests for ten bugs', detail: 'They cover device states, classification order, notifications and password handling on a production platform.', href: '/work/ensmart-hub/#testing', source: 'EnSmart Hub' },
      { claim: 'Found 12 rules that had never run', detail: 'They were correct, but nothing called the step that fed them data.', href: '/work/ensmart-t3x/#challenges', source: 'EnSmart T3X' },
      { claim: 'Works in a codebase with 440+ tests', detail: 'Including recovery procedures tested against a simulated gateway instead of real hardware.', href: '/work/ensmart-t3x/#testing', source: 'EnSmart T3X' },
      { claim: 'Tests this website the same way', detail: 'Unit, browser and accessibility tests run on every change before it is published.', href: '/skills/#testing', source: 'This site' },
    ],
  },
];
