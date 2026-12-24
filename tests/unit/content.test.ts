import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { projects } from '../../src/data/projects';
import { months, roles } from '../../src/data/career';
import { skillGroups } from '../../src/data/skills';
import { lenses } from '../../src/data/lenses';
import * as profile from '../../src/data/profile';

const everything = JSON.stringify({ projects, months, roles, skillGroups, lenses, profile });
const slugs = new Set(projects.map((p) => p.slug));

describe('content', () => {
  it('has unique project addresses and section anchors', () => {
    expect(slugs.size).toBe(projects.length);
    for (const p of projects) expect(new Set(p.sections.map((s) => s.id)).size, p.slug).toBe(p.sections.length);
  });

  it('links skills and evidence only to projects and sections that exist', () => {
    for (const s of skillGroups.flatMap((g) => g.skills)) for (const slug of s.projects) expect(slugs, s.name).toContain(slug);
    const links = [...lenses.flatMap((l) => l.evidence.map((e) => e.href)), ...months.flatMap((m) => (m.events ?? []).flatMap((e) => e.href ?? []))];
    for (const href of links) {
      const m = /^\/work\/([^/]+)\/(?:#(.+))?$/.exec(href);
      if (!m) continue;
      const p = projects.find((x) => x.slug === m[1]);
      expect(p, href).toBeDefined();
      if (m[2]) expect(p!.sections.map((s) => s.id), href).toContain(m[2]);
    }
  });

  it('keeps private details out of a public site', () => {
    expect(everything, 'phone number').not.toMatch(/\+?91[\s-]?\d{5}[\s-]?\d{5}|73382/);
    expect(everything, 'IP address').not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b/);
    expect(everything, 'company address').not.toMatch(/@enphase|enphaseenergy\.com|atlassian|sharepoint/i);
    expect(everything, 'site or serial number').not.toMatch(/\b\d{7,}\b(?!@)/);
  });

  it('states roles honestly', () => {
    const get = (s: string) => projects.find((p) => p.slug === s)!;
    expect(get('ensmart-t3x').role).toBe('Co-developer');
    expect(get('ensmart-hub').role).toBe('Contributor');
    expect(profile.profile.currentTitle).toBe('Tier 3 Technical Support Engineer');
  });

  it('shows a career chart with no missing months that never goes backwards', () => {
    expect(months).toHaveLength(17);
    months.forEach((m, i) => { if (i) expect(m.level).toBeGreaterThanOrEqual(months[i - 1]!.level); });
  });

  it('ships the CV it links to', () => expect(existsSync(`public${profile.profile.cv}`)).toBe(true));
});
