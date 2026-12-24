import { answerLocally } from './local';
import type { Answer, AssistantProvider } from './types';

/** Calls worker/index.ts. No key is ever sent to the browser. Falls back to the local answer on any failure. */
export const remoteProvider: AssistantProvider = {
  id: 'workers-ai',
  label: 'Answers are written by an AI model using this site’s content. Check anything important against the linked pages.',
  async ask(question) {
    try {
      const res = await fetch('/api/ask', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question }), signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Partial<Answer>;
      if (typeof data.text !== 'string' || !Array.isArray(data.sources)) throw new Error('Unexpected response');
      return { text: data.text, sources: data.sources, found: data.found !== false };
    } catch {
      const a = answerLocally(question);
      return { ...a, text: `${a.text} (The AI model is unavailable, so this was looked up from the site.)` };
    }
  },
};
