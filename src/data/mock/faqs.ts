import type { FAQ } from '../../types/content';
import { mockFaqCategories } from './categories';
import { normalizeSEO } from '../../lib/seo/normalize';

const [general, services, process, pricing, support] = mockFaqCategories;

function faqUrl(slug: string): string {
  return `/faq/${slug}/`;
}

function withSeo(
  faq: Omit<FAQ, 'seo' | 'shortAnswer' | 'relatedPostSlugs'> & {
    shortAnswer?: string | null;
    relatedPostSlugs?: string[];
  },
): FAQ {
  const url = faqUrl(faq.slug);
  return {
    shortAnswer: null,
    relatedPostSlugs: [],
    ...faq,
    seo: normalizeSEO({
      fallbackTitle: faq.question,
      fallbackDescription: faq.answer ? faq.answer.replace(/<[^>]+>/g, ' ').trim() : faq.question,
      path: url,
    }),
  };
}

export const mockFaqs: FAQ[] = [
  withSeo({
    id: 1,
    slug: 'what-does-indiaworks-do',
    question: 'What does IndiaWorks actually do?',
    answer:
      '<p>IndiaWorks connects German employers with skilled professionals from India, managing the full hiring pipeline — sourcing, screening, qualification recognition support, visa guidance, and onboarding — so employers can hire internationally without building that expertise in-house.</p>',
    shortAnswer:
      'We manage end-to-end recruitment of skilled Indian professionals for German employers.',
    order: 1,
    category: general,
  }),
  withSeo({
    id: 2,
    slug: 'which-industries-do-you-work-with',
    question: 'Which industries do you recruit for?',
    answer:
      "<p>We primarily work in healthcare and elderly care, skilled trades (electrical, HVAC, plumbing), IT, and engineering — the sectors with the most acute skilled-worker shortages in Germany. If your sector isn't listed, reach out — we regularly evaluate new sourcing partnerships.</p>",
    order: 2,
    category: general,
    relatedPostSlugs: ['germany-skilled-worker-shortage-data'],
  }),
  withSeo({
    id: 3,
    slug: 'do-you-only-work-with-candidates-in-india',
    question: 'Do you only source candidates from India?',
    answer:
      '<p>India is our primary source market and area of deepest expertise — qualification systems, language training partnerships, and candidate networks are all built around it. We do not currently source from other countries.</p>',
    order: 3,
    category: general,
  }),

  withSeo({
    id: 4,
    slug: 'what-services-are-included',
    question: 'What exactly is included in a recruitment engagement?',
    answer:
      '<p>A standard engagement covers: candidate sourcing and screening against your brief, interview coordination, support through the qualification recognition process, visa application guidance, pre-departure preparation for the candidate, and onboarding check-ins during the first weeks of employment.</p>',
    order: 1,
    category: services,
    relatedPostSlugs: ['from-application-to-onboarding-hiring-through-indiaworks'],
  }),
  withSeo({
    id: 5,
    slug: 'do-you-help-with-visa-applications',
    question: 'Do you help with visa applications, or just recruitment?',
    answer:
      '<p>We guide employers and candidates through the visa application process — explaining which route applies (Skilled Worker visa, EU Blue Card, or Chancenkarte), what documentation is needed, and realistic timelines. We are not a law firm; for complex individual cases we work alongside immigration counsel.</p>',
    order: 2,
    category: services,
    relatedPostSlugs: ['chancenkarte-guide-for-employers'],
  }),
  withSeo({
    id: 6,
    slug: 'do-you-provide-language-training',
    question: 'Do candidates receive German language training?',
    answer:
      '<p>Yes, where the role requires it. We coordinate structured German language training toward the level required for the position — commonly B1 or B2 depending on the sector — and track progress as part of the overall placement timeline.</p>',
    order: 3,
    category: services,
  }),

  withSeo({
    id: 7,
    slug: 'how-long-does-recruitment-take',
    question: 'How long does the recruitment process typically take?',
    answer:
      '<p>For non-regulated roles, employers typically see a candidate start within 3–5 months of the initial sourcing brief. Regulated professions such as nursing usually take 6–12 months, primarily due to qualification recognition and language requirements. We provide a realistic timeline estimate at the start of each engagement based on the specific role.</p>',
    shortAnswer: '3–5 months for most roles; 6–12 months for regulated professions like nursing.',
    order: 1,
    category: process,
    relatedPostSlugs: ['from-application-to-onboarding-hiring-through-indiaworks'],
  }),
  withSeo({
    id: 8,
    slug: 'what-is-qualification-recognition',
    question: 'What is "qualification recognition" and why does it take so long?',
    answer:
      '<p>German authorities assess whether a foreign degree or vocational qualification is equivalent to a German one, using the ANABIN database and, where needed, an individual case-by-case assessment. Processing time depends on whether the qualification is already listed and whether the profession is regulated — regulated professions like healthcare take considerably longer.</p>',
    order: 2,
    category: process,
    relatedPostSlugs: ['understanding-anabin-qualification-recognition'],
  }),
  withSeo({
    id: 9,
    slug: 'can-candidates-interview-in-person',
    question: 'Can candidates come to Germany to interview in person?',
    answer:
      "<p>Since the introduction of the Chancenkarte, qualified candidates can enter Germany to job-search and interview in person before an offer is made — something that wasn't practically possible under most previous visa routes.</p>",
    order: 3,
    category: process,
    relatedPostSlugs: ['chancenkarte-guide-for-employers'],
  }),

  withSeo({
    id: 10,
    slug: 'who-pays-the-recruitment-fee',
    question: 'Who pays the recruitment fee — us or the candidate?',
    answer:
      '<p>The employer pays. We do not charge candidates placement or recruitment fees under any circumstances — this is a core part of our ethical recruitment commitment, not an optional add-on.</p>',
    shortAnswer: 'Employers pay; we never charge candidates placement fees.',
    order: 1,
    category: pricing,
    relatedPostSlugs: ['ethical-recruitment-why-it-matters'],
  }),
  withSeo({
    id: 11,
    slug: 'is-there-a-fee-if-a-candidate-doesnt-work-out',
    question: "What happens if a placed candidate doesn't work out?",
    answer:
      '<p>Engagement terms include a replacement guarantee period, during which we will re-source and re-screen a replacement candidate at no additional placement fee if the original hire leaves or is let go within that window. Specific terms are set out in the engagement agreement.</p>',
    order: 2,
    category: pricing,
  }),

  withSeo({
    id: 12,
    slug: 'what-support-is-available-after-placement',
    question: 'What support is available after the candidate starts working?',
    answer:
      "<p>We check in with both the employer and the candidate during the first weeks of employment to identify and resolve any early friction — whether that's workplace integration, housing, or language-related challenges — before it becomes a retention issue.</p>",
    order: 1,
    category: support,
    relatedPostSlugs: ['from-application-to-onboarding-hiring-through-indiaworks'],
  }),
  withSeo({
    id: 13,
    slug: 'how-do-i-get-started',
    question: 'How do we get started with a recruitment engagement?',
    answer:
      "<p>Reach out with an overview of the role or roles you're hiring for. We'll schedule an intake call to build a sourcing brief, walk through realistic timelines for your specific case, and confirm engagement terms before any sourcing begins.</p>",
    order: 2,
    category: support,
  }),
];

export function getMockFaqs(): FAQ[] {
  return [...mockFaqs].sort((a, b) => a.order - b.order);
}

export function getMockFaqBySlug(slug: string): FAQ | null {
  return mockFaqs.find((faq) => faq.slug === slug) ?? null;
}
