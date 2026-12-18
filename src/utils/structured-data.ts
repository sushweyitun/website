import { profile } from '../data/profile';
import { experience } from '../data/experience';
import { education } from '../data/education';
import { languages } from '../data/languages';

/** schema.org Person built only from verified, public data. */
export function personJsonLd(site: URL | undefined): Record<string, unknown> {
  const current = experience.find((e) => !e.end);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    ...(site && { url: site.toString() }),
    address: { '@type': 'PostalAddress', addressLocality: 'Tokyo', addressCountry: 'JP' },
    ...(current && {
      worksFor: {
        '@type': 'Organization',
        name: current.company,
        ...(current.url && { url: current.url }),
      },
    }),
    alumniOf: education.map((e) => ({
      '@type': 'CollegeOrUniversity',
      name: e.institution,
      ...(e.url && { url: e.url }),
    })),
    knowsLanguage: languages.map((l) => l.name),
    sameAs: [profile.links.github, profile.links.linkedin],
  };
}
