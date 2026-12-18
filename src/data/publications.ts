/**
 * Research outputs. Only records with `verified: true` are rendered.
 *
 * Verification (17 Dec 2026): title, author order, venue, year, pages and DOI checked
 * against Crossref; BibTeX derived from DOI content negotiation (doi.org). The thesis
 * was checked against the JAIST repository record behind hdl.handle.net/10119/17540
 * (creator, title, issued 2021-09, degree 修士(情報科学)). Re-checked 17 Dec 2026.
 *
 * Each record is one formal citation (CV, BibTeX). The Research page groups records
 * by topic via `researchTopics`; grouping states no relationship between records.
 */
export type PublicationType = 'journal' | 'conference' | 'thesis';

export interface Publication {
  id: string;
  type: PublicationType;
  title: string;
  authors: string[];
  year: number;
  /** Full venue line for the Research page. */
  venue: string;
  /** Short venue line for Home. */
  shortVenue: string;
  /** Venue line for the CV, without the year. */
  cvVenue: string;
  doi?: string;
  url: string;
  /** Label for the primary link. */
  linkLabel: string;
  bibtex?: string;
  verified: boolean;
}

export const ownerName = 'Su Shwe Yi Tun';

/** Display label for each record type, shared by the Research page, Home and the CV. */
export const publicationTypeLabels: Record<PublicationType, string> = {
  journal: 'Journal article',
  conference: 'Conference paper',
  thesis: 'Master’s thesis',
};

export const publications: Publication[] = [
  {
    id: 'tun2023multimodal',
    type: 'journal',
    title: 'Multimodal Transfer Learning for Oral Presentation Assessment',
    authors: ['Su Shwe Yi Tun', 'Shogo Okada', 'Hung-Hsuan Huang', 'Chee Wee Leong'],
    year: 2023,
    venue: 'IEEE Access, Vol. 11, pp. 84013–84026, 2023.',
    shortVenue: 'IEEE Access, Vol. 11, pp. 84013–84026',
    cvVenue: 'IEEE Access, Vol. 11, pp. 84013–84026',
    doi: '10.1109/ACCESS.2023.3295832',
    url: 'https://doi.org/10.1109/ACCESS.2023.3295832',
    linkLabel: 'Read paper',
    bibtex: `@article{tun2023multimodal,
  title     = {Multimodal Transfer Learning for Oral Presentation Assessment},
  author    = {Tun, Su Shwe Yi and Okada, Shogo and Huang, Hung-Hsuan and Leong, Chee Wee},
  journal   = {IEEE Access},
  volume    = {11},
  pages     = {84013--84026},
  year      = {2023},
  publisher = {Institute of Electrical and Electronics Engineers (IEEE)},
  issn      = {2169-3536},
  doi       = {10.1109/ACCESS.2023.3295832}
}`,
    verified: true,
  },
  {
    id: 'tun2021analysis',
    type: 'conference',
    title: 'Analysis of Modality-Based Presentation Skills Using Sequential Models',
    authors: ['Su Shwe Yi Tun', 'Shogo Okada', 'Hung-Hsuan Huang', 'Chee Wee Leong'],
    year: 2021,
    venue:
      '13th International Conference on Social Computing and Social Media (SCSM 2021), HCI International. Springer, pp. 358–369.',
    shortVenue: 'SCSM 2021 (HCI International 2021), Springer, pp. 358–369',
    cvVenue: 'SCSM 2021 (HCI International 2021), Springer, pp. 358–369',
    doi: '10.1007/978-3-030-77626-8_24',
    url: 'https://doi.org/10.1007/978-3-030-77626-8_24',
    linkLabel: 'Read paper',
    bibtex: `@inproceedings{tun2021analysis,
  title     = {Analysis of Modality-Based Presentation Skills Using Sequential Models},
  author    = {Tun, Su Shwe Yi and Okada, Shogo and Huang, Hung-Hsuan and Leong, Chee Wee},
  booktitle = {Social Computing and Social Media: Experience Design and Social Network Analysis},
  series    = {Lecture Notes in Computer Science},
  pages     = {358--369},
  year      = {2021},
  publisher = {Springer International Publishing},
  isbn      = {9783030776268},
  doi       = {10.1007/978-3-030-77626-8_24}
}`,
    verified: true,
  },
  {
    id: 'tun2021thesis',
    type: 'thesis',
    title: 'Multimodal Transfer Learning for Oral Presentation Assessment',
    authors: ['Su Shwe Yi Tun'],
    year: 2021,
    venue: 'Japan Advanced Institute of Science and Technology, September 2021.',
    shortVenue: 'Master’s thesis, JAIST',
    cvVenue: 'Japan Advanced Institute of Science and Technology (JAIST)',
    url: 'https://hdl.handle.net/10119/17540',
    linkLabel: 'View in repository',
    verified: true,
  },
];

export const publishedRecords = publications.filter((p) => p.verified);

/** A research topic on the Research page: shared title and description, one or more records. */
export interface ResearchTopic {
  id: string;
  title: string;
  description: string;
  /** Record ids, newest first. */
  publicationIds: string[];
}

export const researchTopics: ResearchTopic[] = [
  {
    id: 'multimodal-transfer-learning',
    title: 'Multimodal Transfer Learning for Oral Presentation Assessment',
    description:
      'Investigating multimodal transfer learning approaches for automated oral presentation assessment, addressing the challenges of learning from limited labeled data.',
    publicationIds: ['tun2023multimodal', 'tun2021thesis'],
  },
  {
    id: 'modality-based-presentation-skills',
    title: 'Analysis of Modality-Based Presentation Skills Using Sequential Models',
    description:
      'Exploring sequential modeling techniques for analyzing presentation skills across different communication modalities.',
    publicationIds: ['tun2021analysis'],
  },
];

/** Topics with their verified records resolved; topics without any are dropped. */
export const publishedTopics = researchTopics
  .map((topic) => ({
    ...topic,
    records: topic.publicationIds.flatMap((id) => publishedRecords.filter((p) => p.id === id)),
  }))
  .filter((topic) => topic.records.length > 0);

export const researchAreas = [
  'Multimodal machine learning',
  'Transfer learning',
  'Sequential modeling',
  'Human behavior analysis',
  'Automated presentation assessment',
];
