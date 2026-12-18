/**
 * Selected projects. Nothing is built until a project sets `published: true`: no page, nav link
 * or sitemap entry. Keep drafts outside this repository and add a project only once it is
 * approved for publication (then update check-dist.mjs, tests/pages.ts and the sitemap tests).
 */
export interface Project {
  /** URL-safe id, e.g. "tradeoff". */
  id: string;
  title: string;
  summary: string;
  role: string;
  period: string;
  stack: string[];
  links: { label: string; url: string }[];
  published: boolean;
}

export const projects: Project[] = [];

export const publishedProjects = projects.filter((p) => p.published);
