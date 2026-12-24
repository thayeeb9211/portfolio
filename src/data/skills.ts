export interface Skill { name: string; note: string; projects: string[] }
export const skillGroups: { id: string; name: string; skills: Skill[] }[] = [
  { id: 'programming', name: 'Programming', skills: [
    { name: 'Python', note: 'My main language, for backends, automation and tests.', projects: ['ensmart-t3x', 'ensmart-hub', 'coo-mail-forge', 'battery-ble-recovery', 'flashlogs-maestro', 'orthosecure'] },
    { name: 'JavaScript', note: 'Interfaces for internal tools, and React for SMEHelp.', projects: ['ensmart-t3x', 'coo-mail-forge', 'smehelp'] },
    { name: 'HTML and CSS', note: 'The interfaces of the tools listed here, and this site.', projects: ['ensmart-t3x', 'coo-mail-forge', 'smehelp'] },
    { name: 'SQL', note: 'Fundamentals, mostly with SQLite.', projects: ['ensmart-t3x', 'orthosecure'] },
  ] },
  { id: 'ai', name: 'AI and automation', skills: [
    { name: 'Model Context Protocol (MCP)', note: 'Exposed a support toolkit as tools an assistant can call.', projects: ['ensmart-t3x'] },
    { name: 'Microsoft Copilot Studio', note: 'The agent behind open questions in T3X.', projects: ['ensmart-t3x'] },
    { name: 'AI coding agents', note: 'I build with agents such as Devin, then check the result with tests.', projects: ['ensmart-t3x', 'ensmart-hub'] },
    { name: 'Workflow pipelines', note: 'Multi-step recovery that runs the same way every time.', projects: ['ensmart-t3x', 'battery-ble-recovery'] },
    { name: 'Human approval gates', note: 'Deciding which steps a person must approve.', projects: ['ensmart-t3x'] },
  ] },
  { id: 'backend', name: 'Backend', skills: [
    { name: 'Flask', note: 'The server inside my desktop tools.', projects: ['ensmart-t3x', 'coo-mail-forge', 'orthosecure'] },
    { name: 'FastAPI', note: 'Production features on EnSmart Hub.', projects: ['ensmart-hub'] },
    { name: 'REST APIs', note: 'Designing and calling them, including parallel requests.', projects: ['ensmart-hub', 'coo-mail-forge'] },
    { name: 'WebSockets', note: 'Live connection between a web platform and a desktop bridge.', projects: ['ensmart-hub'] },
    { name: 'SQLite', note: 'Local storage in desktop applications.', projects: ['ensmart-t3x'] },
    { name: 'Firebase Firestore', note: 'Real-time chat and case data.', projects: ['smehelp'] },
  ] },
  { id: 'testing', name: 'Testing and quality', skills: [
    { name: 'pytest and unit testing', note: '55 regression tests on EnSmart Hub, and part of the 440+ suite on T3X.', projects: ['ensmart-hub', 'ensmart-t3x'] },
    { name: 'Playwright', note: 'Sign-in automation at work, and the browser tests for this site.', projects: ['ensmart-hub'] },
    { name: 'Root-cause analysis', note: 'A habit from support, now applied to code.', projects: ['ensmart-hub', 'ensmart-t3x'] },
    { name: 'SonarQube', note: 'The quality check EnSmart Hub code must pass.', projects: ['ensmart-hub'] },
    { name: 'SAST and Trivy', note: 'Security scanning from my IBM internship and DevOps training.', projects: ['orthosecure'] },
  ] },
  { id: 'cloud', name: 'Cloud and DevOps', skills: [
    { name: 'AWS', note: 'Certified Cloud Practitioner. EnSmart Hub stores its data in S3.', projects: ['ensmart-hub'] },
    { name: 'Docker', note: 'Packaging for EnSmart Hub and OrthoSecure.', projects: ['ensmart-hub', 'orthosecure'] },
    { name: 'Jenkins and GitLab CI/CD', note: 'Build and delivery pipelines.', projects: ['ensmart-hub', 'orthosecure'] },
    { name: 'GitHub Actions', note: 'Automated Windows releases, and the checks for this site.', projects: ['ensmart-t3x'] },
    { name: 'Git and Linux', note: 'Everyday tools.', projects: ['ensmart-t3x', 'ensmart-hub'] },
    { name: 'Kubernetes', note: 'Basic. I have worked on applications deployed to it.', projects: ['ensmart-hub', 'orthosecure'] },
    { name: 'Terraform and HashiCorp Vault', note: 'Fundamentals, from training.', projects: [] },
  ] },
];
