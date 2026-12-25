/* Builders for extra JSON-LD blocks (Person, programs, events).
   All values are real college facts — never invented. */
import { SITE } from '../config.js';
import { PROGRAMS } from '../data/college.js';

const ORG = { '@type': ['CollegeOrUniversity', 'EducationalOrganization'], '@id': 'https://brightoniankpk.com/#college', name: 'The Brighton College of Razzar Swabi' };

export function personSchemas() {
  return [
    {
      '@type': 'Person',
      name: SITE.principalName,
      jobTitle: 'Principal',
      description: SITE.principalTitle,
      worksFor: ORG,
    },
    {
      '@type': 'Person',
      name: SITE.coordinatorName,
      jobTitle: 'Academic Coordinator',
      description: SITE.coordinatorTitle,
      worksFor: ORG,
    },
  ];
}

export function programSchemas() {
  return PROGRAMS.map((p) => ({
    '@type': 'EducationalOccupationalProgram',
    name: `${p.name} — Intermediate (11th & 12th)`,
    description: p.desc,
    provider: { ...ORG, url: 'https://brightoniankpk.com/brighton/en/' },
    hasCourse: (p.subjects || []).map((s) => ({ '@type': 'Course', name: s })),
    educationalLevel: 'Intermediate',
    timeToComplete: 'P2Y',
  }));
}

export function eventSchema(n) {
  if (!n || !n.published_at) return null;
  return {
    '@type': 'Event',
    name: n.title,
    startDate: n.published_at,
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: 'The Brighton College of Razzar Swabi',
      address: 'Main Mardan Swabi Road, Near Police Station, Kalu Khan, Swabi, Razzar, PK',
    },
    organizer: ORG,
    description: (n.body || '').slice(0, 200),
  };
}
