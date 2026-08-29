// Schema.org entities for the site.
//
// The point of this file is entity resolution: it lets a search engine or a
// retrieval crawler know that the "Siddhartha Khanooja" on every page is one
// person, with a defined employer, education and set of profiles, rather than
// leaving that to be inferred from prose.

export const SITE = 'https://khanooja.com';
export const PERSON_ID = `${SITE}/#person`;

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Siddhartha Khanooja',
  url: `${SITE}/`,
  email: 'sid@khanooja.com',
  jobTitle: 'AI Product Lead',
  description:
    'Builds AI products for capital markets. Seven years across HSBC, Goldman Sachs and Motilal Oswal.',
  worksFor: { '@type': 'Organization', name: 'Motilal Oswal Financial Services' },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Indian Institute of Management Ahmedabad' },
    { '@type': 'CollegeOrUniversity', name: 'Thapar Institute of Engineering and Technology' },
  ],
  address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressCountry: 'IN' },
  knowsAbout: [
    'AI product management',
    'Algorithmic trading',
    'Capital markets',
    'Credit risk',
    'Large language models',
    'Derivatives',
  ],
  sameAs: ['https://www.linkedin.com/in/khsidd/', 'https://github.com/sidrocks123'],
};

export const authorRef = { '@id': PERSON_ID };

export const website = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: `${SITE}/`,
  name: 'Siddhartha Khanooja',
  publisher: authorRef,
  inLanguage: 'en',
};

export function article(opts: {
  title: string;
  description: string;
  path: string;
  datePublished?: string;
}) {
  return {
    '@type': opts.datePublished ? 'BlogPosting' : 'Article',
    headline: opts.title,
    description: opts.description,
    url: `${SITE}${opts.path}`,
    mainEntityOfPage: `${SITE}${opts.path}`,
    author: authorRef,
    publisher: authorRef,
    inLanguage: 'en',
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
  };
}
