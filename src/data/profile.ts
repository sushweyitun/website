/** Identity and shared links. Single source of truth for every page. */
export const profile = {
  name: 'Su Shwe Yi Tun',
  role: 'Software Engineer',
  location: 'Tokyo, Japan',
  siteLabel: 'su-syt.dev',
  links: {
    github: 'https://github.com/sushweyitun',
    linkedin: 'https://www.linkedin.com/in/su-shwe-yi-tun-252a38193/',
  },
  /**
   * Path to an approved, current CV PDF in /public (e.g. '/su-shwe-yi-tun-cv.pdf').
   * The CV page shows "Download CV" only when this is set. Never use the historical CV.
   */
  cvPdf: undefined as string | undefined,
} as const;

export const cvSummary =
  'Software engineer with experience in full-stack web development, backend APIs, payment integrations, and LLM-powered applications. I care about building software that is reliable and easy to maintain.';
