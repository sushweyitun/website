export interface YearMonth {
  year: number;
  month: number; // 1–12
}

export interface Experience {
  company: string;
  url?: string;
  title: string;
  location: string;
  start: YearMonth;
  /** Omit for the current role. */
  end?: YearMonth;
  /** Homepage paragraphs (approved copy). */
  summary: string[];
  /** CV bullet points (approved copy). */
  responsibilities: string[];
  /** Technologies as shown on the homepage. */
  homeTechnologies: string[];
  /** Technologies as shown on the CV. */
  cvTechnologies: string[];
}

/** Newest first. Copy is the approved wording from the implementation spec (§6, §8). */
export const experience: Experience[] = [
  {
    company: 'ZAIKO',
    url: 'https://zaiko.io/en',
    title: 'Software Engineer',
    location: 'Tokyo, Japan',
    start: { year: 2025, month: 6 },
    summary: [
      'Develop and maintain software for a global digital ticketing platform, working across backend services and user-facing features. My contributions include creator-facing functionality, payment integrations, and backend APIs for the mobile point-of-sale (POS) application.',
    ],
    responsibilities: [
      'Develop and maintain creator-facing features for a digital ticketing platform.',
      'Develop backend APIs for the mobile point-of-sale (POS) application.',
      'Implement payment processing workflows and third-party integrations.',
    ],
    homeTechnologies: ['PHP', 'Laravel', 'JavaScript', 'Vue.js'],
    cvTechnologies: ['PHP', 'Laravel', 'JavaScript', 'Vue.js'],
  },
  {
    company: 'Aluminum Inc.',
    url: 'https://aluminum.io/',
    title: 'Software Engineer',
    location: 'Nagoya, Japan',
    start: { year: 2021, month: 12 },
    end: { year: 2025, month: 5 },
    summary: [
      'Developed and maintained full-stack web applications, including LLM-powered solutions.',
      'Developed an LLM-powered customer support platform and contributed to automated document processing, payment integrations, membership management, authentication systems, and improvements to existing applications.',
    ],
    responsibilities: [
      'Developed and maintained full-stack web applications using Ruby on Rails and JavaScript.',
      'Developed an LLM-powered customer support platform using retrieval-augmented generation (RAG), replacing third-party support tools.',
      'Developed LLM-powered document processing services for automated receipt and invoice management.',
      'Implemented payment processing and membership management services for an event management platform.',
      'Developed dictionary search functionality for a Chinese language learning application.',
      'Implemented authentication and authorization services.',
      'Developed responsive user interfaces based on Figma designs.',
      'Maintained a legacy Ruby on Rails application through version upgrades, wrote unit tests, and set up CI/CD pipelines as part of a five-person team.',
    ],
    homeTechnologies: ['Ruby on Rails', 'JavaScript', 'Vue.js', 'Tailwind CSS', 'LLMs', 'RAG'],
    cvTechnologies: [
      'Ruby on Rails',
      'JavaScript',
      'Vue.js',
      'Tailwind CSS',
      'LLMs',
      'RAG',
      'OAuth 2.0',
      'OpenID Connect',
      'CI/CD',
    ],
  },
  {
    company: 'iCONEXT',
    url: 'https://iconext.co.th/',
    title: 'Junior Web Developer',
    location: 'Bangkok, Thailand',
    start: { year: 2019, month: 3 },
    end: { year: 2019, month: 7 },
    summary: [
      'Contributed to the development of an automobile import and export management system, implementing features related to import operations using C# and ASP.NET MVC.',
    ],
    responsibilities: [
      'Contributed to an automobile import and export management system.',
      'Implemented import-related features using C# and ASP.NET MVC.',
    ],
    homeTechnologies: ['C#', 'ASP.NET MVC'],
    cvTechnologies: ['C#', 'ASP.NET MVC'],
  },
];
