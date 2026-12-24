import type { Project } from './types';

/**
 * Every claim here was checked against the project source, its history or the project's own records.
 * Internal Enphase tools are described at a high level on purpose: no code, endpoints, customer data,
 * device commands or system names. Keep it that way when you edit.
 */
export const projects: Project[] = [
  {
    slug: 'ensmart-t3x',
    title: 'EnSmart T3X',
    subtitle: 'Tier 3 diagnostics and recovery platform',
    summary:
      'A Windows application that finds faults in solar gateways and batteries, runs recovery steps across a fleet, and keeps the support case in the same place.',
    role: 'Co-developer',
    team: 'Two engineers: Maaz and me',
    period: '2026 to present',
    setting: 'Enphase Energy',
    tier: 'flagship',
    stack: ['Python', 'Flask', 'JavaScript', 'SQLite', 'MCP', 'Microsoft Copilot Studio', 'pytest', 'GitHub Actions'],
    lenses: ['ai', 'software', 'test'],
    facts: [
      { value: '2', label: 'engineers on the project' },
      { value: '440+', label: 'automated tests' },
      { value: '12', label: 'silent diagnostic rules repaired' },
    ],
    internal: true,
    sections: [
      {
        id: 'overview',
        heading: 'What it is',
        blocks: [
          { type: 'text', paragraphs: [
            'EnSmart T3X is the application Tier 3 engineers open when a solar site needs more than a phone call. It scans gateways, works out what is wrong with a site, runs recovery steps on one device or many, and keeps the case notes alongside.',
            'It earned a Special Recognition Award at Enphase Energy in September 2026.',
          ] },
        ],
      },
      {
        id: 'problem',
        heading: 'The problem',
        blocks: [
          { type: 'text', paragraphs: [
            'A hard case meant moving between separate tools to look up the site, reach the device and write up the case. Each recovery was a list of manual steps repeated for every device, which is slow and easy to get wrong.',
          ] },
          { type: 'list', items: [
            'Put diagnosis, recovery and case work in one application.',
            'Run the same recovery the same way every time, on one device or a whole fleet.',
            'Let an assistant help, without letting it change a device on its own.',
            'Make each release safe to install on a colleague’s machine.',
          ] },
        ],
      },
      {
        id: 'architecture',
        heading: 'How it fits together',
        blocks: [
          { type: 'text', paragraphs: ['A simplified view. Names and internals are left out because the platform is private to Enphase.'] },
          { type: 'layers', label: 'Simplified architecture of EnSmart T3X, from the engineer down to the devices', layers: [
            { name: 'What the engineer sees', parts: ['Windows desktop app', 'Case desk', 'Assistant and voice control'] },
            { name: 'What does the work', parts: ['Site triage', 'Recovery pipelines', 'Orbit toolkit', 'MCP tools'] },
            { name: 'What keeps it safe', parts: ['Permission levels', 'Human approval', 'Activity log'] },
            { name: 'What it works on', parts: ['Local SQLite data', 'Site data services', 'Gateways and batteries'] },
          ] },
        ],
      },
      {
        id: 'contributions',
        heading: 'What I built',
        blocks: [
          { type: 'list', items: [
            'Integrated the TriagePro 2.0 engine, so one site or a pasted list of sites goes through the same analysis, with pause, resume and cancel for long batches.',
            'Found and fixed the fault that had kept 12 microinverter rules from ever running.',
            'Built the Orbit support toolkit and exposed it to the assistant through the Model Context Protocol. The first release had nine tools; they were later consolidated to five.',
            'Added a battery analysis step to the pipeline builder, so a pipeline can find the affected batteries itself.',
            'Added the approval gate that stops for human review before firmware goes to a battery in a non-standard state.',
          ] },
        ],
      },
      {
        id: 'team',
        heading: 'Working with Maaz',
        blocks: [
          { type: 'text', paragraphs: [
            'T3X is a two-person project. My colleague Maaz and I are its only developers, and the platform is the result of both our work. The section above lists only what I built; the rest of this page describes what we ship together.',
          ] },
        ],
      },
      {
        id: 'workflow',
        heading: 'From symptom to recovery',
        blocks: [
          { type: 'flow', label: 'Diagnostic and recovery workflow', steps: [
            { title: 'Find', text: 'Scan a gateway, or enter one site or many.' },
            { title: 'Triage', text: 'Rules turn raw device data into one clear reason per site.' },
            { title: 'Propose', text: 'The matching recovery pipeline is suggested, with its steps shown.' },
            { title: 'Approve', text: 'An engineer reviews it. Nothing changes on a device before this.', gate: true },
            { title: 'Recover', text: 'Steps run in order, on one device or across a fleet.' },
            { title: 'Record', text: 'The outcome is logged against the case.' },
          ] },
        ],
      },
      {
        id: 'ai',
        heading: 'Where AI helps, and where it stops',
        blocks: [
          { type: 'text', paragraphs: [
            'The assistant can look things up and use the platform’s MCP tools. Exact commands are handled by ordinary code with no model involved. Open questions can go to a Microsoft Copilot Studio agent. Voice control transcribes speech on the engineer’s own machine.',
            'A model can only propose an action. The platform checks each proposal against its permission rules, and an engineer decides.',
          ] },
        ],
      },
      {
        id: 'approval',
        heading: 'Human approval',
        blocks: [
          { type: 'ladder', label: 'Permission levels in EnSmart T3X', rungs: [
            { level: 'Read', example: 'Look up a site', rule: 'Can run on its own' },
            { level: 'Action', example: 'A routine, non-destructive task', rule: 'One click from an engineer' },
            { level: 'Destructive', example: 'Anything that changes a device', rule: 'Explicit confirmation, never automatic' },
            { level: 'Restricted', example: 'The riskiest operations', rule: 'A person only. Never offered to the assistant' },
          ] },
          { type: 'text', paragraphs: [
            'Battery recovery adds one more check. If a battery is in a state the standard procedure does not cover, the pipeline pauses and asks for a manual review before any firmware is sent.',
          ] },
        ],
      },
      {
        id: 'testing',
        heading: 'Testing and releases',
        blocks: [
          { type: 'text', paragraphs: [
            'More than 440 automated tests cover the platform. Recovery pipelines are tested against a simulated gateway with a virtual clock, so long procedures and their waits can be checked without touching a real device.',
          ] },
          { type: 'flow', label: 'Release pipeline', steps: [
            { title: 'Tag', text: 'A version tag starts the release. It must match the version in the code.' },
            { title: 'Build', text: 'GitHub Actions builds the Windows application from pinned dependencies.' },
            { title: 'Verify', text: 'The build fails if a required file or module is missing.', gate: true },
            { title: 'Publish', text: 'The installer and a checksum are released, and installed copies can update.' },
          ] },
        ],
      },
      {
        id: 'challenges',
        heading: 'Problems worth describing',
        blocks: [
          { type: 'fixes', items: [
            { problem: 'Twelve rules that never fired', cause: 'The rules were correct, but the analysis stage that feeds them was never called, so they always saw empty data and stayed silent.', fix: 'Connected the analysis stage to the triage run, and corrected two mismatched data fields that had silenced other rules the same way.' },
            { problem: 'A recovery that refused valid work', cause: 'The battery pipeline accepted only a few expected states and stopped for everything else, with no way forward.', fix: 'Replaced the hard stop with a conditional approval gate. Standard cases run as before; unusual ones wait for an engineer.' },
            { problem: 'An action that stayed hidden', cause: 'The screen decided whether a device was offline from its status text, while triage used the time of its last report. When they disagreed, the recovery button did not appear.', fix: 'Made the screen fall back to the triage result, so both parts of the app agree.' },
          ] },
        ],
      },
      {
        id: 'impact',
        heading: 'What changed',
        blocks: [
          { type: 'text', paragraphs: [
            'Tier 3 engineers can diagnose, recover and document a case in one application, and apply the same recovery to many devices at once. Enphase recognised the work with a Special Recognition Award. I have not published time or cost savings for T3X because I do not have a verified figure.',
          ] },
        ],
      },
    ],
  },
  {
    slug: 'ensmart-hub',
    title: 'EnSmart Hub',
    subtitle: 'Production diagnostics and support platform',
    summary:
      'The web platform support engineers use to diagnose sites and manage cases. I contributed backend features, sign-in automation, bug fixes and regression tests.',
    role: 'Contributor',
    team: 'Cross-functional engineering team',
    period: 'Sep 2026 to present',
    setting: 'Enphase Energy',
    tier: 'flagship',
    stack: ['Python', 'FastAPI', 'WebSockets', 'Playwright', 'AWS S3', 'Docker', 'Kubernetes', 'Jenkins', 'SonarQube'],
    lenses: ['software', 'test', 'ai'],
    facts: [
      { value: '50+', label: 'support engineers use it daily' },
      { value: '10', label: 'reported bugs I traced and fixed' },
      { value: '55', label: 'regression tests I wrote for them' },
    ],
    internal: true,
    sections: [
      { id: 'overview', heading: 'What it is', blocks: [
        { type: 'text', paragraphs: [
          'EnSmart Hub is a browser-based platform that brings site diagnosis, device access and case management together for Enphase support teams. It went live in October 2026 and more than 50 support engineers use it every day.',
          'I am one of several contributors. The platform’s overall design and much of its code belong to colleagues. This page covers my part.',
        ] },
      ] },
      { id: 'contributions', heading: 'What I built', blocks: [
        { type: 'list', items: [
          'The backend for bulk case actions, which lets an engineer comment on, move, assign or close many cases at once. It covers 270 case queues and 1,100+ case owners, and replaced a placeholder.',
          'Connectivity between the web platform and a desktop bridge over WebSockets, so engineers can open a device terminal from the browser.',
          'Automated single sign-on with Playwright, including the multi-factor step, which the engineer still approves personally.',
          'Fixes for ten reported bugs in status detection, notifications, reporting and SSH login, with 55 regression tests.',
        ] },
      ] },
      { id: 'bridge', heading: 'Reaching a device from a browser', blocks: [
        { type: 'text', paragraphs: ['A simplified view of the path my WebSocket work supports.'] },
        { type: 'flow', label: 'How a browser session reaches a device', steps: [
          { title: 'Browser', text: 'The engineer opens a terminal in the Hub.' },
          { title: 'Hub', text: 'The server relays the session over a WebSocket.' },
          { title: 'Desktop bridge', text: 'A small app on the engineer’s own machine makes the secure connection.' },
          { title: 'Device', text: 'Output streams back the same way.' },
        ] },
      ] },
      { id: 'debugging', heading: 'Five of the ten bugs', blocks: [
        { type: 'text', paragraphs: ['In most of these, the visible symptom was a long way from the cause. These five show the range.'] },
        { type: 'fixes', items: [
          { problem: 'The wrong headline problem', cause: 'Background lookups were started and then forgotten. The status was chosen before their results came back, so the real fault lost to a less important one.', fix: 'Kept a reference to every lookup and waited for all of them before classifying the site.' },
          { problem: 'An open breaker shown as closed', cause: 'The code trusted the position the device had been told to take, not the warning flags showing where it really was.', fix: 'Checked the flags as well, and let them override the commanded position.' },
          { problem: 'A page that loaded forever', cause: 'One request had no time limit. If the server stalled, the page waited with no error.', fix: 'Added a 30-second limit, a clear error state and a Retry button.' },
          { problem: 'Sign-in failed for some passwords', cause: 'Certain special characters were escaped for the wrong context in a generated script, so the password arrived altered.', fix: 'Corrected the escaping, with 13 tests covering the characters alone and in combination.' },
          { problem: 'Notifications sent to everyone', cause: 'Messages had no recipient, so a note meant for one person appeared for all.', fix: 'Added recipients, and kept general announcements visible to everyone.' },
        ] },
      ] },
      { id: 'testing', heading: 'Keeping them fixed', blocks: [
        { type: 'text', paragraphs: [
          'The 55 tests cover eight of the ten fixes: device states, meter status, classification order, phase detection, notification rules, status colours and two password bugs. The other two were page loading and layout fixes. The tests run with the platform’s wider suite, and code also goes through a SonarQube quality check.',
        ] },
      ] },
      { id: 'collaboration', heading: 'Working across teams', blocks: [
        { type: 'text', paragraphs: [
          'Bug reports came from support teams in the US, India and EMEA. I traced each one I took to its cause, documented it, and delivered the fix through the shared codebase. My support background helped: I knew what the screen should have said.',
        ] },
      ] },
      { id: 'impact', heading: 'What changed', blocks: [
        { type: 'text', paragraphs: [
          'Engineers can act on many cases in one step instead of opening each one, and ten reported faults are fixed.',
        ] },
      ] },
    ],
  },
  {
    slug: 'coo-mail-forge',
    title: 'COO Mail Forge',
    subtitle: 'Ownership-transfer automation',
    summary: 'A desktop tool that writes ownership-transfer emails and updates the account, cutting time per case from 4.5 to 2.5 minutes.',
    role: 'Sole developer',
    team: 'Just me',
    period: 'Jun to Jul 2026',
    setting: 'Enphase Energy',
    tier: 'tool',
    stack: ['Python', 'Flask', 'JavaScript', 'PyInstaller'],
    lenses: ['ai', 'software'],
    facts: [
      { value: '44%', label: 'less time per case, by internal analysis' },
      { value: '18', label: 'built-in email templates' },
      { value: '4,400', label: 'hours a year projected for a team of five' },
    ],
    internal: true,
    sections: [
      { id: 'problem', heading: 'The problem', blocks: [
        { type: 'text', paragraphs: ['When a home with solar is sold, the system has to move to the new owner. Each case meant reading the request in one system, looking up the site in a second, changing access in a third, and writing an email by hand. An experienced agent needed about four and a half minutes, many times a day.'] },
      ] },
      { id: 'solution', heading: 'What I built', blocks: [
        { type: 'list', items: [
          'A site lookup that fills in the installer, contact and system details.',
          '18 email templates covering completed transfers, missing documents, mismatched names and leased systems, plus custom templates agents can save.',
          'One-click account actions: transfer ownership, change system type, manage who has access.',
          'A single Windows file that runs with no installation.',
        ] },
        { type: 'flow', label: 'A transfer with COO Mail Forge', steps: [
          { title: 'Look up', text: 'Enter the site. Details fill in.' },
          { title: 'Choose', text: 'Pick the situation. The email is drafted.' },
          { title: 'Check', text: 'The agent reads and edits it.', gate: true },
          { title: 'Finish', text: 'Update the account in one click.' },
        ] },
      ] },
      { id: 'challenges', heading: 'Problems worth describing', blocks: [
        { type: 'fixes', items: [
          { problem: 'Slow lookups', cause: 'Each site needed eight requests, made one after another.', fix: 'Grouped them into three parallel batches with a shared connection, which made lookups three to five times faster.' },
          { problem: 'A setting that could be lost', cause: 'Changing a user’s role could silently reset whether a system was leased.', fix: 'The tool reads the current setting first and preserves it with every change.' },
        ] },
      ] },
      { id: 'impact', heading: 'What changed', blocks: [
        { type: 'text', paragraphs: ['An internal analysis put a standard case at 2.5 minutes, down from 4.5. For a team of five handling 100 cases each a day, that projects to about 4,400 hours a year. The yearly figure is a projection, not a measured saving.'] },
      ] },
    ],
  },
  {
    slug: 'battery-ble-recovery',
    title: 'Battery and BLE Recovery Tools',
    subtitle: 'Firmware recovery and reconnection',
    summary: 'Two guided Python tools: one recovers battery firmware, the other reconnects batteries that have lost communication.',
    role: 'Developer',
    team: 'Enphase support tooling',
    period: '2026',
    setting: 'Enphase Energy',
    tier: 'tool',
    stack: ['Python', 'Bluetooth Low Energy', 'Windows API', 'SQLite'],
    lenses: ['ai', 'software'],
    internal: true,
    sections: [
      { id: 'problem', heading: 'The problem', blocks: [
        { type: 'text', paragraphs: ['Recovering a battery remotely is a long sequence of commands with waits in between. Typing them by hand is slow, and a step sent too early can leave the update stuck.'] },
      ] },
      { id: 'solution', heading: 'What I built', blocks: [
        { type: 'list', items: [
          'A firmware recovery tool that runs the right sequence for each battery generation, for one battery or several.',
          'A reconnection tool that finds batteries that have dropped off, scans for them over Bluetooth Low Energy and provisions them again.',
          'A one-click abort sequence for a stuck update.',
        ] },
        { type: 'flow', label: 'Reconnecting a battery', steps: [
          { title: 'Detect', text: 'List the batteries that have lost contact.' },
          { title: 'Scan', text: 'Look for them over Bluetooth.' },
          { title: 'Confirm', text: 'The engineer checks the result.', gate: true },
          { title: 'Provision', text: 'Add each battery back to its gateway.' },
          { title: 'Verify', text: 'Check the gateway’s own records.' },
        ] },
      ] },
      { id: 'challenges', heading: 'Problems worth describing', blocks: [
        { type: 'fixes', items: [
          { problem: 'Commands sent too soon', cause: 'Devices take different times to respond, and fixed short waits were not enough.', fix: 'Set each wait from measured response times, and built the abort sequence for when an update still stalls.' },
        ] },
      ] },
    ],
  },
  {
    slug: 'flashlogs-maestro',
    title: 'Flashlogs Maestro',
    subtitle: 'Microinverter log retrieval and analysis',
    summary: 'A Python tool that retrieves microinverter logs, finds grid overvoltage events and produces a report ready to attach to the case.',
    role: 'Co-developer',
    team: 'Built with Maaz',
    period: 'Jun to Jul 2026',
    setting: 'Enphase Energy',
    tier: 'tool',
    stack: ['Python', 'JavaScript', 'PyInstaller'],
    lenses: ['software'],
    internal: true,
    sections: [
      { id: 'problem', heading: 'The problem', blocks: [
        { type: 'text', paragraphs: ['When grid voltage runs too high, microinverters protect themselves by switching off, and the customer sees lost production. The evidence is in the device’s own logs, which were slow to retrieve and hard to read.'] },
      ] },
      { id: 'solution', heading: 'What it does', blocks: [
        { type: 'flow', label: 'From device log to case evidence', steps: [
          { title: 'Connect', text: 'Discover the microinverters on a site and preselect the faulty ones.' },
          { title: 'Retrieve', text: 'Download logs with live progress.' },
          { title: 'Analyse', text: 'Find overvoltage events, counted by day with peak levels.' },
          { title: 'Report', text: 'Export a clear summary image for the case.' },
        ] },
        { type: 'text', paragraphs: ['It supports two generations of microinverter in one application and ships as a single Windows file.'] },
      ] },
    ],
  },
  {
    slug: 'smehelp',
    title: 'SMEHelp',
    subtitle: 'Live case help from subject experts',
    summary: 'A React and Firestore prototype that connects engineers with subject-matter experts through live case chat.',
    role: 'Developer',
    team: 'Prototype',
    period: '2026',
    setting: 'Enphase Energy',
    tier: 'tool',
    stack: ['React', 'JavaScript', 'Firebase Firestore', 'Vite'],
    lenses: ['software'],
    internal: true,
    sections: [
      { id: 'problem', heading: 'The problem', blocks: [
        { type: 'text', paragraphs: ['Engineers with a difficult case need the right expert quickly, and the answer is worth keeping for the next person.'] },
      ] },
      { id: 'solution', heading: 'What I built', blocks: [
        { type: 'list', items: [
          'Engineers submit a case; an expert accepts it and both work in a live chat.',
          'Different views for engineers, experts, supervisors and managers.',
          'A PDF report of the finished conversation.',
          'A fallback to browser storage when no database is configured, which keeps demos simple.',
        ] },
      ] },
      { id: 'status', heading: 'Where it stands', blocks: [
        { type: 'text', paragraphs: ['This is a prototype. Sign-in is simulated, and real authentication and access rules would come before any production use.'] },
      ] },
    ],
  },
  {
    slug: 'orthosecure',
    title: 'OrthoSecure',
    subtitle: 'Secure dental practice management',
    summary: 'A dental practice management system deployed through a pipeline with security scanning built in.',
    role: 'Team lead',
    team: 'Internship team',
    period: 'Oct 2024 to Mar 2025',
    setting: 'IBM internship',
    tier: 'earlier',
    stack: ['Python', 'Flask', 'MySQL', 'Docker', 'GitLab CI/CD', 'Kubernetes', 'SAST'],
    lenses: ['software', 'test'],
    internal: false,
    sections: [
      { id: 'overview', heading: 'What it is', blocks: [
        { type: 'text', paragraphs: ['OrthoSecure manages the records of a dental practice. During my IBM internship I led the team that automated its deployment, with security scanning as part of the pipeline.'] },
      ] },
      { id: 'pipeline', heading: 'The pipeline', blocks: [
        { type: 'flow', label: 'OrthoSecure delivery pipeline', steps: [
          { title: 'Commit', text: 'A change starts the GitLab pipeline.' },
          { title: 'Scan', text: 'Static analysis and security scanning look for vulnerabilities.', gate: true },
          { title: 'Package', text: 'The application is built into a Docker image.' },
          { title: 'Deploy', text: 'The image is deployed automatically.' },
        ] },
      ] },
    ],
  },
  {
    slug: 'finforesight',
    title: 'FinForesight',
    subtitle: 'Financial analysis and forecasting',
    summary: 'A final-year research project on AI-assisted financial analysis and forecasting. Winner of the Best Research Award.',
    role: 'Final-year project',
    team: 'KNS Institute of Technology',
    period: '2025',
    setting: 'University',
    tier: 'earlier',
    stack: ['Python', 'Machine learning'],
    lenses: ['ai'],
    internal: false,
    sections: [
      { id: 'overview', heading: 'What it is', blocks: [
        { type: 'text', paragraphs: ['FinForesight was my final-year research project at KNS Institute of Technology. It explored how AI can support financial analysis and forecasting, and received the institute’s Best Research Award.'] },
      ] },
    ],
  },
  {
    slug: 'mediscan',
    title: 'MediScan',
    subtitle: 'Eye disease classification',
    summary: 'A machine learning project that sorts eye images into cataract, diabetic retinopathy, glaucoma or normal, using VGG16.',
    role: 'Developer',
    team: 'Machine learning project',
    setting: 'Machine learning',
    tier: 'earlier',
    stack: ['Python', 'VGG16', 'Deep learning'],
    lenses: ['ai'],
    internal: false,
    sections: [
      { id: 'overview', heading: 'What it is', blocks: [
        { type: 'text', paragraphs: ['MediScan classifies eye images into four groups: cataract, diabetic retinopathy, glaucoma and normal. It is built on VGG16, an established image recognition network.', 'It is a learning project, not a medical device, and should not be used for diagnosis.'] },
      ] },
    ],
  },
];

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
