export type Lens = 'ai' | 'software' | 'test';

export interface Step { title: string; text: string; gate?: boolean }

export type Block =
  | { type: 'text'; paragraphs: string[] }
  | { type: 'list'; items: string[] }
  | { type: 'flow'; label: string; steps: Step[] }
  | { type: 'layers'; label: string; layers: { name: string; parts: string[] }[] }
  | { type: 'ladder'; label: string; rungs: { level: string; example: string; rule: string }[] }
  | { type: 'fixes'; items: { problem: string; cause: string; fix: string }[] };

export interface Section { id: string; heading: string; blocks: Block[] }

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  /** One sentence. Used in lists, search results, meta descriptions and assistant answers. */
  summary: string;
  role: string;
  team: string;
  period?: string;
  setting: 'Enphase Energy' | 'IBM internship' | 'University' | 'Machine learning';
  tier: 'flagship' | 'tool' | 'earlier';
  stack: string[];
  lenses: Lens[];
  facts?: { value: string; label: string }[];
  sections: Section[];
  internal: boolean;
}
