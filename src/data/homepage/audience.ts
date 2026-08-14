import type { AudienceItem } from '../../types/marketing';

export const audienceItems: AudienceItem[] = [
  {
    title: 'For employers',
    description:
      'Build a reliable pipeline of skilled professionals for healthcare, skilled trades, and technical roles — without building international recruitment expertise in-house.',
    cta: {
      label: 'Explore employer resources',
      url: '/blog/category/employer-resources/',
      style: 'ghost',
    },
  },
  {
    title: 'For candidates',
    description:
      'Get clear guidance on qualification recognition, visa routes, and what to expect at every stage — from application through relocation.',
    cta: { label: 'Read candidate FAQs', url: '/faq/', style: 'ghost' },
  },
];
