import { describe, expect, it, vi } from 'vitest';
import worker, { handleAsk } from '../../worker/index';

const env = (over = {}) => ({
  AI: { run: vi.fn(async () => ({ response: 'A model answer.' })) },
  ASSETS: { fetch: vi.fn(async () => new Response('asset')) },
  MODEL: 'test-model', ...over,
});
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://site.test/api/ask', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });

describe('AI endpoint', () => {
  it('grounds the model in site content and returns sources', async () => {
    const e = env();
    const res = await handleAsk(post({ question: 'What is EnSmart T3X?' }), e);
    const data = (await res.json()) as { text: string; sources: unknown[] };
    expect(data.text).toBe('A model answer.');
    expect(data.sources.length).toBeGreaterThan(0);
    expect(JSON.stringify(e.AI.run.mock.calls)).toContain('Maaz');
  });
  it('does not call the model when the site has no answer', async () => {
    const e = env();
    const data = (await (await handleAsk(post({ question: 'What is the capital of France?' }), e)).json()) as { found: boolean };
    expect(data.found).toBe(false);
    expect(e.AI.run).not.toHaveBeenCalled();
  });
  it('falls back to the scripted answer when the model fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await handleAsk(post({ question: 'What is EnSmart T3X?' }), env({ AI: { run: async () => { throw new Error('daily limit'); } } }));
    expect(res.status).toBe(200);
    expect(((await res.json()) as { text: string }).text).toContain('Maaz');
  });
  it.each([[{ question: '' }, 400], [{ question: 'x'.repeat(301) }, 400], [{ question: 5 }, 400], ['not json', 400]])('rejects bad input %#', async (body, status) =>
    expect((await handleAsk(post(body), env())).status).toBe(status));
  it('rejects other methods, other sites and floods', async () => {
    expect((await handleAsk(new Request('https://site.test/api/ask'), env())).status).toBe(405);
    expect((await handleAsk(post({ question: 'hi' }, { origin: 'https://evil.test' }), env())).status).toBe(403);
    expect((await handleAsk(post({ question: 'hi' }), env({ LIMITER: { limit: async () => ({ success: false }) } }))).status).toBe(429);
  });
  it('serves the site for every other address', async () => expect(await (await worker.fetch(new Request('https://site.test/work/'), env())).text()).toBe('asset'));
});
