import type { Category } from '../../types/content';

export const mockCategories: Category[] = [
  { id: 1, name: 'Recruitment Guides', slug: 'recruitment-guides', count: 2 },
  { id: 2, name: 'Recognition & Qualifications', slug: 'recognition-qualifications', count: 1 },
  { id: 3, name: 'Immigration & Visas', slug: 'immigration-visas', count: 1 },
  { id: 4, name: 'Employer Resources', slug: 'employer-resources', count: 1 },
  { id: 5, name: 'Industry Insights', slug: 'industry-insights', count: 1 },
];

export const mockFaqCategories: Category[] = [
  { id: 101, name: 'General', slug: 'general', count: 3 },
  { id: 102, name: 'Our Services', slug: 'services', count: 3 },
  { id: 103, name: 'Recruitment Process', slug: 'process', count: 3 },
  { id: 104, name: 'Pricing & Fees', slug: 'pricing', count: 2 },
  { id: 105, name: 'Support', slug: 'support', count: 2 },
];

export function getMockCategoryBySlug(slug: string): Category | null {
  return mockCategories.find((category) => category.slug === slug) ?? null;
}
