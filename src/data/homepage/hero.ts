import type { HeroContent } from '../../types/marketing';

export const heroContent: HeroContent = {
  eyebrow: 'Skilled talent, India to Germany',
  heading: 'Hire skilled professionals from India, the ethical way',
  description:
    'IndiaWorks manages the full recruitment pipeline — sourcing, qualification recognition, visa guidance, and onboarding — so German employers can hire internationally with confidence.',
  primaryCta: { label: 'Get in touch', url: '/contact/', style: 'primary' },
  secondaryCta: { label: 'Read our insights', url: '/blog/', style: 'secondary' },
  image: {
    url: '/mock/hero-indiaworks.svg',
    alt: 'Illustration representing recruitment between India and Germany',
    width: 1200,
    height: 1000,
  },
};
