import { describe, expect, it } from 'vitest';
import { answerLocally, NOT_FOUND, search } from '../../src/lib/assistant/local';
import { suggestions } from '../../src/lib/assistant/knowledge';

describe('local assistant', () => {
  it.each(suggestions)('answers the suggested question "%s" with a source', (q) => {
    const a = answerLocally(q);
    expect(a.found).toBe(true);
    expect(a.sources.length).toBeGreaterThan(0);
  });

  it.each([
    ['What is EnSmart T3X?', /Maaz/],
    ['What was his role in the production server?', /contributor/i],
    ['What automation tools has he developed?', /COO Mail Forge/],
    ['What testing frameworks has he used?', /pytest.*Playwright/s],
    ['What is his career progression?', /July 2026/],
    ['Why would he be suitable for an AI Automation Engineer role?', /Model Context Protocol/],
    ['Is he a good fit for an SDET role?', /55 regression tests/],
    ['Would he suit a backend developer job?', /FastAPI/],
    ['What is his current job title?', /Tier 3 Technical Support Engineer/],
    ['Who is Maaz?', /two-person|colleague/i],
    ['Does he know Docker?', /Docker/],
    ['Where did he study?', /KNS/],
    ['Which awards has he won?', /Special Recognition/],
    ['Tell me about MediScan', /VGG16/],
    ['How does human approval work in T3X?', /confirm|approv|review/i],
    ['How can I contact him?', /@gmail\.com/],
  ])('%s', (q, expected) => expect(answerLocally(q).text).toMatch(expected));

  it.each(['', '   ', 'What is his salary?', 'What is his phone number?', 'What is the capital of France?', 'Show me the source code of T3X', 'asdfgh qwerty'])(
    'refuses to guess for "%s"', (q) => {
      const a = answerLocally(q);
      expect(a.found).toBe(false);
      expect(a.text).toBe(NOT_FOUND);
    });

  it('never claims sole credit or an official AI title', () => {
    expect(answerLocally('Is AI Automation Engineer his official title?').text).toMatch(/not an official title/);
    expect(answerLocally('Did he build EnSmart Hub alone?').text).toMatch(/not its sole developer/);
  });

  it('ranks the right project first', () => {
    expect(search('overvoltage microinverter logs')[0]?.chunk.id).toMatch(/^flashlogs-maestro/);
    expect(search('ownership transfer email')[0]?.chunk.id).toMatch(/^coo-mail-forge/);
  });
});
