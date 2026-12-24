import { projects } from '../../data/projects';
import { profile, awards, certifications, publicCode } from '../../data/profile';
import { roles } from '../../data/career';
import { skillGroups } from '../../data/skills';
import type { Block } from '../../data/types';
import type { Source } from './types';

export interface Chunk { id: string; title: string; href: string; text: string; answer: string }

const blockText = (b: Block): string => {
  switch (b.type) {
    case 'text': return b.paragraphs.join(' ');
    case 'list': return b.items.join(' ');
    case 'flow': return b.steps.map((s) => `${s.title}: ${s.text}`).join(' ');
    case 'layers': return b.layers.map((l) => `${l.name}: ${l.parts.join(', ')}.`).join(' ');
    case 'ladder': return b.rungs.map((r) => `${r.level}: ${r.example}. ${r.rule}.`).join(' ');
    case 'fixes': return b.items.map((f) => `${f.problem}. ${f.cause} ${f.fix}`).join(' ');
  }
};

/** The assistant knows only what the site says. Edit src/data and it updates with the pages. */
export const chunks: Chunk[] = [
  ...projects.flatMap((p) => [
    {
      id: p.slug, title: p.title, href: `/work/${p.slug}/`,
      text: `${p.title} ${p.title} ${p.subtitle} ${p.summary} ${p.role} ${p.team} ${p.stack.join(' ')}`,
      answer: `${p.title}: ${p.summary} Role: ${p.role.toLowerCase()}. Built with ${p.stack.join(', ')}.`,
    },
    ...p.sections.map((s) => {
      const text = s.blocks.map(blockText).join(' ');
      return { id: `${p.slug}#${s.id}`, title: `${p.title}: ${s.heading.toLowerCase()}`, href: `/work/${p.slug}/#${s.id}`, text: `${p.title} ${s.heading} ${text}`, answer: text };
    }),
  ]),
  ...skillGroups.flatMap((g) => g.skills.map((k) => {
    const used = k.projects.map((s) => projects.find((p) => p.slug === s)?.title).filter(Boolean).join(', ');
    return { id: `skill-${k.name}`, title: `Skills: ${g.name.toLowerCase()}`, href: `/skills/#${g.id}`, text: `${k.name} ${k.name} skill ${k.note} ${used}`, answer: `${k.name}: ${k.note}${used ? ` Used in ${used}.` : ''}` };
  })),
  ...roles.map((r) => ({ id: `role-${r.title}`, title: r.title, href: '/journey/', text: `${r.title} ${r.org} ${r.period} ${r.lead} ${r.points.join(' ')}`, answer: `${r.title}, ${r.org}, ${r.period}. ${r.points.join(' ')}` })),
  { id: 'awards', title: 'Awards', href: '/journey/#awards', text: `awards award recognition achievements prize ${awards.map((a) => `${a.title} ${a.detail}`).join(' ')}`, answer: awards.map((a) => `${a.title} (${a.date}): ${a.detail}.`).join(' ') },
  { id: 'certifications', title: 'Certifications', href: '/journey/#certifications', text: `certifications certified certificate ${certifications.map((c) => `${c.title} ${c.by}`).join(' ')}`, answer: `Certifications: ${certifications.map((c) => `${c.title} (${c.by})`).join('; ')}.` },
  { id: 'education', title: 'Education', href: '/journey/#education', text: `education degree university college graduate cgpa study studied ${Object.values(profile.education).join(' ')}`, answer: `${profile.education.degree}, ${profile.education.school}, ${profile.education.date}. ${profile.education.grade}.` },
  { id: 'public-code', title: 'Public code', href: '/work/#public-code', text: `github public code repository open source ${publicCode.map((c) => `${c.title} ${c.summary} ${c.stack.join(' ')}`).join(' ')}`, answer: publicCode.map((c) => `${c.title}: ${c.summary}`).join(' ') },
];

export interface Intent { id: string; match: RegExp; answer: string; sources: Source[] }
const src = (title: string, href: string): Source => ({ title, href });
const titles = (t: string) => projects.filter((p) => p.tier === t).map((p) => p.title).join(', ');

export const intents: Intent[] = [
  { id: 'contact', match: /\b(contact|e-?mail address|reach (him|you|thayeeb)|get in touch|linkedin|hire him|interview)\b/i,
    answer: `Email ${profile.email} or message him on LinkedIn. He is based in ${profile.location}.`, sources: [src('Contact', '/#contact'), src('Download CV', profile.cv)] },
  { id: 'title', match: /\b(job title|current (role|title|job|position)|official title|works? (now|currently)|where does he work)\b/i,
    answer: `His title is ${profile.currentTitle} at ${profile.employer}. AI automation, software and test work are part of that role; “AI Automation Engineer” describes what he does, not an official title.`, sources: [src('Journey', '/journey/')] },
  { id: 'fit-test', match: /\b(suit\w*|fit|good for|why (hire|would|should)|right for|qualified)\b.*\b(test|qa|sdet|quality)\b/i,
    answer: 'For test roles: he wrote 55 regression tests while fixing ten reported bugs on a production platform, works on a second platform with 440+ automated tests, uses pytest and Playwright, and tests this website with unit, browser and accessibility checks. He also spent 11 months hearing directly from customers how products fail.', sources: [src('EnSmart Hub: keeping them fixed', '/work/ensmart-hub/#testing'), src('Testing skills', '/skills/#testing')] },
  { id: 'fit-software', match: /\b(suit\w*|fit|good for|why (hire|would|should)|right for|qualified)\b.*\b(software|backend|developer|python)\b/i,
    answer: 'For software roles: he writes Python backends used in production. He built the bulk case action service on a FastAPI platform used by 50+ engineers a day, co-developed a Windows platform with one other engineer, and was the sole developer of a tool that cut time per case by 44%.', sources: [src('EnSmart Hub', '/work/ensmart-hub/'), src('EnSmart T3X', '/work/ensmart-t3x/')] },
  { id: 'fit-ai', match: /\b(suit\w*|fit|good for|why (hire|would|should)|right for|qualified)\b/i,
    answer: 'For AI automation roles: he has connected an assistant to real support tools through the Model Context Protocol, added human approval before risky device operations, and automated repetitive work with a 44% time reduction by internal analysis. He knows the problems first-hand from customer support.', sources: [src('Where AI helps, and where it stops', '/work/ensmart-t3x/#ai'), src('COO Mail Forge', '/work/coo-mail-forge/')] },
  { id: 'career', match: /\b(career|progress\w*|journey|promot\w*|growth|background|timeline)\b/i,
    answer: 'He joined Enphase Energy in August 2025 as Engineer 1, Technical Support, and handled 1,600+ customer contacts that year with 97.99% first-call resolution. He was Employee of the Month in December 2025 and moved to Tier 3 in July 2026, after 11 months. Since then he has co-developed EnSmart T3X, which earned a Special Recognition Award in September 2026, and contributed to the production platform EnSmart Hub.', sources: [src('Journey', '/journey/')] },
  { id: 'hub-role', match: /\b(production server|ensmart hub|the hub|production platform)\b/i,
    answer: 'He is a contributor on EnSmart Hub, not its sole developer. He built the backend for bulk case actions (270 queues, 1,100+ owners), added WebSocket connectivity and automated single sign-on, and fixed ten reported bugs with 55 regression tests. 50+ support engineers use the platform every day.', sources: [src('EnSmart Hub case study', '/work/ensmart-hub/')] },
  { id: 't3x', match: /^(?!.*\b(test|approv|mcp|ai\b|architect|challenge|maaz)).*\bt3x\b/i,
    answer: `${projects[0]!.summary} Thayeeb develops it with one colleague, Maaz. It has 440+ automated tests, an assistant that uses MCP tools, and human approval before anything changes a device.`, sources: [src('EnSmart T3X case study', '/work/ensmart-t3x/')] },
  { id: 'testing', match: /\b(test(s|ing)?|qa|quality)\b.*\b(framework|tool|experience|used|use|know)\w*|\b(framework|tool)s?\b.*\btest/i,
    answer: 'pytest and Python unit tests, Playwright for browser automation, and SonarQube for code quality. He wrote 55 regression tests on EnSmart Hub and co-develops T3X, which has 440+ tests. His public code includes Selenium tests for YouTube features.', sources: [src('Testing skills', '/skills/#testing'), src('EnSmart Hub: keeping them fixed', '/work/ensmart-hub/#testing')] },
  { id: 'automation', match: /\bautomat(ion|ed|e)\b.*\b(tool|built|build|develop|project|has)\w*|\b(tool|built|develop)\w*\b.*\bautomat/i,
    answer: `His automation tools are ${titles('tool')}. He also builds recovery pipelines in EnSmart T3X and sign-in automation in EnSmart Hub.`, sources: [src('All work', '/work/'), src('COO Mail Forge', '/work/coo-mail-forge/')] },
  { id: 'software-exp', match: /\b(software|engineering|development|backend|coding|programming)\b.*\b(experience|background|skills?)\b/i,
    answer: 'He writes Python with Flask and FastAPI, plus JavaScript and React. He co-developed a Windows platform (EnSmart T3X), contributed features to a production web platform (EnSmart Hub), and built COO Mail Forge alone.', sources: [src('Work', '/work/'), src('Skills', '/skills/')] },
  { id: 'projects', match: /\b(projects?|what (has|did) (he|thayeeb|you) (built|build|made|make)|portfolio|work on)\b/i,
    answer: `Two platforms: ${titles('flagship')}. Four tools: ${titles('tool')}. Earlier projects: ${titles('earlier')}.`, sources: [src('All work', '/work/')] },
];

export const suggestions = [
  'What projects has Thayeeb built?',
  'What is EnSmart T3X?',
  'What was his role in the production server?',
  'What automation tools has he developed?',
  'What testing frameworks has he used?',
  'What is his career progression?',
  'Why would he suit an AI automation role?',
  'What software engineering experience does he have?',
];
