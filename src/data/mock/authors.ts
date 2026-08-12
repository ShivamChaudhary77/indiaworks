import type { Author } from '../../types/content';

/**
 * Mock authors. Realistic bylines for an India↔Germany skilled-worker
 * recruitment company — not final copy, replace once real team bios exist.
 */
export const mockAuthors: Author[] = [
  {
    id: 1,
    name: 'Anjali Rao',
    slug: 'anjali-rao',
    role: 'Senior Recruitment Specialist',
    bio: 'Anjali leads healthcare and skilled-trades placements between India and Germany, working directly with employers to build compliant, long-term hiring pipelines.',
    avatarUrl: '/mock/avatar-anjali.svg',
    url: '/blog/author/anjali-rao/',
    socialUrl: 'https://www.linkedin.com/',
  },
  {
    id: 2,
    name: 'Markus Weber',
    slug: 'markus-weber',
    role: 'Immigration & Compliance Advisor',
    bio: 'Markus advises employers on German immigration law, qualification recognition, and the Chancenkarte — with a decade of experience in cross-border labour mobility.',
    avatarUrl: '/mock/avatar-markus.svg',
    url: '/blog/author/markus-weber/',
    socialUrl: 'https://www.linkedin.com/',
  },
  {
    id: 3,
    name: 'Priya Nair',
    slug: 'priya-nair',
    role: 'Content Lead',
    bio: 'Priya writes about the practical realities of international recruitment, translating immigration policy and labour-market research into guidance employers can act on.',
    avatarUrl: '/mock/avatar-priya.svg',
    url: '/blog/author/priya-nair/',
    socialUrl: null,
  },
];

export function getMockAuthorBySlug(slug: string): Author | null {
  return mockAuthors.find((author) => author.slug === slug) ?? null;
}
