export const profile = {
  name: 'Mohammed Thayeeb Shariff',
  shortName: 'Thayeeb',
  currentTitle: 'Tier 3 Technical Support Engineer',
  employer: 'Enphase Energy',
  focus: ['AI automation', 'software engineering', 'test automation'],
  location: 'Bengaluru, India',
  email: 'thayeebshariff9211@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mohammed-thayeeb-shariff-2b614b2b2/',
  github: 'https://github.com/thayeeb-9211',
  github2: 'https://github.com/thayeeb9211',
  cv: '/cv/Mohammed-Thayeeb-Shariff-CV.pdf',
  headline: ['Engineering Intelligence.', 'Automating Impact.'],
  story: 'From solving customer problems to engineering the systems that solve them at scale.',
  pitch: 'I build intelligent automation, diagnostic systems, software tools, and reliable engineering workflows that transform complex problems into scalable solutions.',
  intro:
    'I’m Mohammed Thayeeb Shariff. I joined Enphase Energy to answer solar support calls, moved to Tier 3 in 11 months, and now build the automation, tools and tests that support engineers rely on.',
  education: {
    degree: 'B.E. in Information Science and Engineering',
    school: 'KNS Institute of Technology, Bengaluru',
    date: 'May 2025',
    grade: 'CGPA 8.29/10',
    note: 'Helped lead the Tech-Takshak 2K24 and CodeCrusade AI Hackathon events.',
  },
} as const;

export const awards = [
  { title: 'Special Recognition Award', detail: 'For EnSmart T3X, Enphase Energy', date: 'Sep 2026' },
  { title: 'Employee of the Month', detail: 'Enphase Energy, as “The Unstoppable Rookie”', date: 'Dec 2025' },
  { title: 'Wall of Fame', detail: 'Enphase Energy', date: 'Nov 2025' },
  { title: 'Customer support leadership recognition', detail: 'Enphase Energy', date: 'Oct 2025' },
  { title: 'Best Dream Team', detail: 'Team award, Enphase Energy', date: 'Q3 2025' },
  { title: 'Best Research Award', detail: 'For the final-year project FinForesight, KNS Institute of Technology', date: '2025' },
  { title: 'Best Category Prize, Entertainment and OTT', detail: 'CosmoCloud Low-Code Hackathon, for an AI-powered streaming platform', date: '2024' },
] as const;

export const certifications = [
  { title: 'AWS Certified Cloud Practitioner', by: 'Amazon Web Services' },
  { title: 'AWS re/Start graduate', by: 'AWS and Magic Bus Foundation' },
  { title: 'GitOps Essentials', by: 'The Linux Foundation' },
  { title: 'API Fundamentals', by: 'Postman' },
  { title: 'AI/ML and Agile/Scrum', by: 'Infosys Springboard' },
  { title: 'DevOps', by: 'IBM and Rooman Technologies' },
  { title: 'Python programming', by: 'Indian Tech Keys' },
] as const;

/** Public repositories only. Employer code is private and is never linked. */
export const publicCode = [
  {
    title: 'YouTube feature tests',
    summary: 'Selenium and Python tests for YouTube features such as sign-in, search and ad handling.',
    stack: ['Python', 'Selenium'],
    href: 'https://github.com/thayeeb-9211/YOUTUBE_AUTOMATION',
  },
  {
    title: 'Virtual art gallery',
    summary: 'A gallery management system with a PHP and MySQL backend.',
    stack: ['PHP', 'MySQL', 'HTML', 'CSS'],
    href: 'https://github.com/thayeeb-9211/virtual-art-gallery',
  },
] as const;
