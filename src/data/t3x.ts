/** Extra content for the EnSmart T3X showcase. The written case study lives in projects.ts. */
export const showcase = {
  title: 'EnSmart T3X',
  line: 'Engineering Intelligence into Technical Operations',
  subtitle: 'A diagnostics and recovery platform co-developed by two engineers to transform complex troubleshooting into intelligent, automated workflows.',
};

export const film = {
  src: '/media/t3x-film.mp4', small: '/media/t3x-film-720.mp4', poster: '/media/t3x-poster.webp', seconds: 34,
  note: 'An illustrated film, 34 seconds, no sound. It shows how T3X works, not its real screens.',
  transcript: [
    'Night. Rows of devices glow blue, stretching to the horizon. One flickers and turns red. “Somewhere in a fleet, one solar site goes quiet.”',
    'The red device lifts out of its row. A sheet of light passes through it, it opens into layers, and loose signals gather around one glowing cause. “T3X scans it and finds one clear reason.”',
    'Six tiles line up: Find, Triage, Propose, Approve, Recover, Record. The first three light up. “It prepares the recovery.”',
    'Approve glows amber and everything else goes dark. “Then it stops. A person decides.” The tile is pressed and turns green.',
    'The device closes and drops back into place. Green light spreads outward from it across every row. “One device, or a whole fleet.”',
    'The title appears: “EnSmart T3X. Co-developed by Mohammed Thayeeb Shariff and Maaz.”',
  ],
};

export const highlights = [
  { id: 'scan', name: 'Gateway scanning', text: 'Look up a gateway and see its status, firmware and connection in one place, before deciding what to do.' },
  { id: 'triage', name: 'Site triage', text: 'Rules turn raw device data into one clear reason for each site, for a single site or a pasted list of them.' },
  { id: 'fleet', name: 'Fleet recovery', text: 'Run the same recovery on many devices at once, with live progress and one summary at the end.' },
  { id: 'desk', name: 'Case desk', text: 'Notes, stages, call-back reminders and the activity timeline sit beside the diagnosis, not in another window.' },
  { id: 'orbit', name: 'Orbit toolkit', text: 'Everyday support tools in one panel, which the assistant can also use through the Model Context Protocol.' },
  { id: 'voice', name: 'Voice control', text: 'Say “triage site” and a number, and it starts. Speech is transcribed on the engineer’s own machine.' },
] as const;

/** Mirrors the four permission levels described in the case study. */
export const requests = [
  { ask: 'Show me this site’s status', level: 'Read', route: ['Assistant finds the right tool', 'Permission check: read only', 'Runs straight away'], outcome: 'Answered', detail: 'Looking something up changes nothing, so it can run on its own.', tone: 'good' },
  { ask: 'Add a note to this case', level: 'Action', route: ['Assistant drafts the note', 'Permission check: action', 'Engineer clicks once'], outcome: 'One click needed', detail: 'Routine, non-destructive work is prepared in full, then waits for a single click.', tone: 'wait' },
  { ask: 'Recover twelve gateways', level: 'Destructive', route: ['Assistant proposes a pipeline', 'Permission check: changes devices', 'Engineer reviews and confirms'], outcome: 'Explicit confirmation needed', detail: 'Anything that changes a device needs a deliberate confirmation. It never runs automatically.', tone: 'wait' },
  { ask: 'Do the riskiest operation', level: 'Restricted', route: ['Assistant recognises the request', 'Permission check: restricted', 'Stops here'], outcome: 'Refused', detail: 'The assistant is never offered these. Only a person can do them, by hand.', tone: 'stop' },
] as const;
