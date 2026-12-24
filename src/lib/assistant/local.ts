import { chunks, intents, type Chunk } from './knowledge';
import type { Answer, AssistantProvider } from './types';

const STOP = new Set('a an and are as at be been but by can could did do does for from had has have he her him his how i in is it its me my of on or our she so some tell than that the their them there these they this to use used using was we were what when where which who why will with would you your thayeeb about any know experience'.split(' '));
const SYNONYMS: Record<string, string[]> = {
  aws: ['cloud'], ci: ['pipeline', 'jenkins'], cd: ['pipeline'], llm: ['assistant', 'model', 'copilot'], chatbot: ['assistant', 'copilot'], bug: ['fault', 'fix'],
  solar: ['gateway', 'battery'], safety: ['approval'], safe: ['approval'], colleague: ['maaz'], teammate: ['maaz'], db: ['sqlite', 'firestore'], database: ['sqlite', 'firestore', 'mysql'],
  salesforce: ['case'], frontend: ['react', 'javascript'], speech: ['voice'], selenium: ['youtube'], medical: ['mediscan'], finance: ['finforesight'], stock: ['finforesight'], dental: ['orthosecure'], security: ['sast', 'scanning'],
};

const stem = (w: string) => w.replace(/(?:ies)$/, 'y').replace(/(?:ing|ed|es|s)$/, (m) => (w.length - m.length >= 3 ? '' : m));
export const tokens = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !STOP.has(w) && w.length > 1).map(stem);

const docs = chunks.map((c) => {
  const words = tokens(c.text);
  const tf = new Map<string, number>();
  for (const w of words) tf.set(w, (tf.get(w) ?? 0) + 1);
  return { chunk: c, tf, length: words.length };
});
const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length;
const df = (w: string) => docs.filter((d) => d.tf.has(w)).length;

/** BM25 ranking over the site's own content. */
export function search(question: string, limit = 3): { chunk: Chunk; score: number }[] {
  const base = tokens(question);
  const extra = (question.toLowerCase().match(/[a-z0-9]+/g) ?? []).flatMap((w) => SYNONYMS[w] ?? []).map(stem);
  const terms = new Map<string, number>([...extra.map((w) => [w, 0.6] as const), ...base.map((w) => [w, 1] as const)]);
  return docs
    .map((d) => {
      let score = 0;
      for (const [w, weight] of terms) {
        const f = d.tf.get(w);
        if (!f) continue;
        const n = df(w);
        const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
        score += weight * idf * ((f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.length) / avg)));
      }
      return { chunk: d.chunk, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

const shorten = (s: string, max = 420) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
  return end > 120 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

export const NOT_FOUND = 'I don’t have that in this portfolio, so I won’t guess. Try one of the suggested questions, or email Thayeeb.';
const PRIVATE = /\b(salary|ctc|pay|age|phone|married|religion|address|password|source code|credential|customer (data|name)s?)\b/i;

export function answerLocally(question: string): Answer {
  const none: Answer = { text: NOT_FOUND, sources: [{ title: 'Contact', href: '/#contact' }], found: false };
  const q = question.trim();
  if (!q || PRIVATE.test(q)) return none;
  const intent = intents.find((i) => i.match.test(q));
  if (intent) return { text: intent.answer, sources: intent.sources, found: true };
  const hits = search(q);
  const top = hits[0];
  if (!top || top.score < 3) return none;
  const others = hits.slice(1).filter((h) => h.score > top.score * 0.6 && h.chunk.href !== top.chunk.href);
  return { text: shorten(top.chunk.answer), sources: [top, ...others].map((h) => ({ title: h.chunk.title, href: h.chunk.href })), found: true };
}

export const localProvider: AssistantProvider = {
  id: 'local',
  label: 'Answers are looked up from this site’s own content. No AI model is running.',
  ask: async (q) => answerLocally(q),
};
