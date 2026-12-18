export const site = 'https://su-syt.dev';

export const pages = [
  {
    path: '/',
    title: 'Su Shwe Yi Tun — Software Engineer',
    h1: 'Hi, I’m Su.',
    nav: 'Home',
  },
  {
    path: '/research/',
    title: 'Research — Su Shwe Yi Tun',
    h1: 'Research',
    nav: 'Research',
  },
  {
    path: '/cv/',
    title: 'Curriculum vitae — Su Shwe Yi Tun',
    h1: 'Su Shwe Yi Tun',
    nav: 'CV',
  },
];

/** Sections that must never be reachable (spec §4). */
export const unpublished = [
  '/projects/',
  '/projects/tradeoff/',
  '/projects/multi-agent-workflow/',
  '/writing/',
  '/writing/worktree-isolation-for-coding-agents/',
  '/blog/',
  '/labs/',
  '/about/',
  '/experience/',
];
