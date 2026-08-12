import type { BlogPost, FeaturedImage } from '../../types/content';
import { mockAuthors } from './authors';
import { mockCategories } from './categories';
import { mockFaqs } from './faqs';
import { normalizeSEO } from '../../lib/seo/normalize';

/**
 * Realistic mock blog content for Phase 2 frontend design work. Reflects
 * IndiaWorks' actual subject matter (India↔Germany skilled-worker
 * recruitment) so templates are tested against content they'll actually
 * render — not lorem ipsum. Replace with real WordPress + ACF data once
 * docs/wordpress-acf-fields.md is implemented.
 */

function coverImage(file: string, alt: string): FeaturedImage {
  const full = { url: `/mock/${file}`, width: 1600, height: 900 };
  return {
    alt,
    full,
    sizes: {
      thumbnail: { url: `/mock/${file}`, width: 300, height: 169 },
      medium: { url: `/mock/${file}`, width: 600, height: 338 },
      large: { url: `/mock/${file}`, width: 1024, height: 576 },
    },
  };
}

const [anjali, markus, priya] = mockAuthors;
const [recruitmentGuides, recognition, immigration, employerResources, industryInsights] =
  mockCategories;

function wordCount(html: string): number {
  return html
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

function withSeo(post: Omit<BlogPost, 'seo' | 'readingTime' | 'url' | 'relatedFAQs'>): BlogPost {
  const readingTime = post.content ? Math.max(1, Math.round(wordCount(post.content) / 200)) : null;
  const url = `/blog/${post.slug}/`;
  // Mirrors the real WordPress `related_faqs` relationship field (ACF) — reuses
  // the reverse links already declared on mock FAQs (FAQ.relatedPostSlugs).
  const relatedFAQs = mockFaqs.filter((faq) => faq.relatedPostSlugs.includes(post.slug));
  return {
    ...post,
    readingTime,
    url,
    relatedFAQs,
    seo: normalizeSEO({
      fallbackTitle: post.title,
      fallbackDescription: post.excerpt,
      path: url,
      image: post.featuredImage?.full.url ?? null,
    }),
  };
}

export const mockPosts: BlogPost[] = [
  withSeo({
    id: 1,
    slug: 'understanding-anabin-qualification-recognition',
    title: 'Understanding ANABIN: How German Employers Verify Foreign Qualifications',
    excerpt:
      'ANABIN is the database German authorities use to assess foreign degrees and vocational qualifications. Here is what employers need to know before making an offer.',
    content: `
      <p>When a German employer wants to hire a candidate trained outside the EU, one question comes up almost immediately: will this qualification actually be recognized? For most degrees and vocational certificates, the starting point is ANABIN — the database maintained by the Central Office for Foreign Education (ZAB) that classifies foreign institutions and qualifications.</p>

      <h2>What ANABIN actually tells you</h2>
      <p>ANABIN doesn't grant recognition on its own. Instead, it classifies the issuing institution (using categories from H+ to H-) and, for many qualifications, the degree itself. An H+ rating means the institution is considered equivalent to a German university; H- means it isn't recognized as a higher education institution at all. Most Indian universities on major state lists fall into the H+ category, but the specific degree program still needs to be checked individually.</p>

      <h3>Why the distinction matters</h3>
      <p>An H+ institution rating does not automatically mean every degree from that institution transfers cleanly. Employers sometimes assume a green light on the institution is the end of the process — it's the start. The next step is checking whether the specific course of study appears in ANABIN's degree-level listings, and if it doesn't, requesting an individual assessment.</p>

      <blockquote>"We've seen offers delayed by months simply because nobody checked ANABIN before the employment contract was signed. It's a five-minute lookup that prevents a five-month problem."</blockquote>

      <h2>The individual assessment route</h2>
      <p>When a qualification isn't listed, or the candidate's field is regulated (healthcare, engineering, law), an individual recognition procedure through the relevant competent body is required. This typically involves:</p>
      <ul>
        <li>Certified translations of all academic transcripts and certificates</li>
        <li>A detailed course-content comparison against the closest German equivalent</li>
        <li>For regulated professions, an assessment by the relevant chamber or licensing authority</li>
        <li>In some cases, an aptitude test or adaptation period</li>
      </ul>

      <h3>Typical processing times</h3>
      <table>
        <thead>
          <tr><th>Qualification type</th><th>Typical processing time</th></tr>
        </thead>
        <tbody>
          <tr><td>Listed degree, H+ institution</td><td>1–2 weeks (verification only)</td></tr>
          <tr><td>Unlisted degree, non-regulated profession</td><td>4–8 weeks</td></tr>
          <tr><td>Regulated profession (e.g. nursing)</td><td>3–6 months</td></tr>
        </tbody>
      </table>

      <h2>What this means for hiring timelines</h2>
      <p>Build the recognition check into your hiring timeline from the first interview, not after the offer letter. For regulated professions especially, starting the assessment early can be the difference between a candidate starting in three months versus nine.</p>
    `,
    featuredImage: coverImage(
      'cover-recognition.svg',
      'Illustration of a certificate representing qualification recognition',
    ),
    author: markus,
    publishedAt: '2026-06-02T09:00:00Z',
    updatedAt: '2026-07-10T14:30:00Z',
    category: recognition,
    tags: [
      { id: 1, name: 'ANABIN', slug: 'anabin' },
      { id: 2, name: 'Qualification Recognition', slug: 'qualification-recognition' },
    ],
    featured: true,
    editorNote:
      'This guide is updated periodically as ZAB updates institution ratings. Last verified July 2026.',
    directAnswer:
      "ANABIN is a database that classifies foreign institutions and degrees to help German authorities and employers assess whether a qualification is recognized. Check both the institution rating (H+ to H-) and whether the specific degree is listed — an individual assessment is required if it isn't.",
    keyTakeaways: [
      'ANABIN classifies institutions (H+ to H-) separately from individual degree programs.',
      'An H+ institution rating alone does not guarantee the specific degree is recognized.',
      'Regulated professions like nursing require a separate assessment by the relevant chamber.',
      'Start the recognition check during the interview stage, not after the offer.',
    ],
    importantFacts: [
      'ZAB (Zentralstelle für ausländisches Bildungswesen) maintains the ANABIN database.',
      'Most major Indian universities carry an H+ institution rating.',
      'Regulated-profession assessments can take 3–6 months.',
    ],
    definitions: [
      {
        term: 'ANABIN',
        definition:
          'A database maintained by ZAB that classifies foreign educational institutions and, for many programs, individual degrees, for recognition purposes in Germany.',
      },
      {
        term: 'Individual assessment (Einzelfallprüfung)',
        definition:
          "A case-by-case recognition procedure used when a qualification isn't listed in ANABIN or belongs to a regulated profession.",
      },
    ],
    faq: [
      {
        question: 'Does an H+ rating guarantee my candidate’s degree is recognized?',
        answer:
          'No. H+ describes the issuing institution, not the specific degree program. You still need to check whether that exact program is listed, or request an individual assessment if it isn’t.',
      },
      {
        question: 'Who pays for the recognition assessment?',
        answer:
          'This varies by employer — some cover the fee as part of the relocation package, others ask candidates to pay upfront and reimburse after the probation period. There is no legal requirement either way.',
      },
    ],
  }),

  withSeo({
    id: 2,
    slug: 'chancenkarte-guide-for-employers',
    title: 'The Chancenkarte Explained: A Complete Guide for Employers Hiring Internationally',
    excerpt:
      "Germany's opportunity card lets skilled workers enter the country to job-search without a firm offer in hand. Here's how it changes hiring for employers.",
    content: `
      <p>Since June 2024, Germany's Chancenkarte (Opportunity Card) has given qualified foreign workers a way to enter the country and search for jobs directly, rather than needing a signed employment contract before arrival. For employers, this changes the shape of the talent pipeline in a meaningful way.</p>

      <h2>How the points system works</h2>
      <p>Eligibility is based on a points system covering qualification, work experience, language skills, age, and connection to Germany. Applicants need a minimum score, combined with either a recognized qualification or professional experience, to qualify.</p>
      <ul>
        <li>Qualification (recognized foreign degree or vocational training)</li>
        <li>German or English language proficiency</li>
        <li>Age (candidates under 35 score more favourably)</li>
        <li>Prior work experience in Germany or with German connections</li>
      </ul>

      <h2>What changes for employers</h2>
      <p>Previously, most work-visa routes required a signed contract before the candidate could even enter Germany — creating a chicken-and-egg problem where employers were reluctant to make offers to candidates they hadn't met in person, and candidates couldn't travel to interview without a visa tied to an offer.</p>
      <p>The Chancenkarte breaks that loop. Candidates can enter on the card, attend interviews and trial work days in person, and employers can make a hiring decision based on direct assessment rather than remote interviews alone.</p>

      <h3>Practical implications for your hiring process</h3>
      <ol>
        <li>You can now interview shortlisted candidates in Germany before extending an offer.</li>
        <li>Trial work periods become realistic — something rarely possible with pre-arrival contracts.</li>
        <li>Time-to-hire may shift: candidates need the card issued first, which takes some administrative lead time.</li>
      </ol>

      <h2>Where it fits alongside other visa routes</h2>
      <p>The Chancenkarte is not a replacement for the Skilled Worker visa or EU Blue Card — it's a job-search bridge. Once a candidate has an offer, they typically transition to the appropriate work-visa category rather than remaining on the Chancenkarte.</p>
    `,
    featuredImage: coverImage(
      'cover-immigration.svg',
      'Illustration of a passport and stamp representing German immigration',
    ),
    author: markus,
    publishedAt: '2026-05-18T09:00:00Z',
    updatedAt: '2026-05-18T09:00:00Z',
    category: immigration,
    tags: [
      { id: 3, name: 'Chancenkarte', slug: 'chancenkarte' },
      { id: 4, name: 'Work Visas', slug: 'work-visas' },
    ],
    featured: false,
    editorNote: null,
    directAnswer:
      'The Chancenkarte (Opportunity Card) lets qualified foreign workers enter Germany to search for jobs in person, without needing a signed contract first. Employers can interview and trial candidates locally before making an offer, then transition them to a standard work visa.',
    keyTakeaways: [
      'Candidates qualify via a points system covering qualification, language, age, and experience.',
      'The card enables in-person interviews and trial work — not possible under contract-first visas.',
      'It is a job-search bridge, not a replacement for the Skilled Worker visa or EU Blue Card.',
    ],
    importantFacts: [
      'Introduced in June 2024 as part of Germany’s Skilled Immigration Act reforms.',
      'Candidates under 35 receive additional points in the eligibility scoring.',
    ],
    definitions: [
      {
        term: 'Chancenkarte',
        definition:
          "Germany's points-based opportunity card allowing qualified foreign nationals to enter the country to search for employment without a prior job offer.",
      },
    ],
    faq: [],
  }),

  withSeo({
    id: 3,
    slug: 'hiring-healthcare-workers-from-india',
    title: 'Hiring Skilled Healthcare Workers from India: A Practical Guide for German Employers',
    excerpt:
      "Germany's healthcare sector faces a well-documented shortage. Here's what a realistic, compliant hiring pipeline from India actually looks like end to end.",
    content: `
      <p>Germany's healthcare and long-term care sectors have among the most acute skilled-worker shortages in the country. Hiring internationally is no longer a supplementary strategy for many hospitals and care providers — it's core to staffing plans. India, with a large pool of trained nurses and allied health professionals, has become one of the most active source countries.</p>

      <h2>The recognition step is non-negotiable</h2>
      <p>Unlike many other professions, nursing and most healthcare roles are regulated in Germany. That means qualification recognition through the relevant state authority (Landesprüfungsamt) is mandatory before a candidate can practise — not optional, and not something that can be worked around with a lower job title.</p>
      <p>In practice, this usually means:</p>
      <ul>
        <li>A formal equivalence assessment comparing the Indian nursing curriculum to the German training framework</li>
        <li>Where gaps exist, a knowledge adaptation course or exam (Kenntnisprüfung)</li>
        <li>German language proficiency, typically B2 for nursing roles</li>
      </ul>

      <h3>Language requirements deserve early attention</h3>
      <p>B2-level German is a substantial requirement, and building it into the hiring timeline early — rather than treating it as a formality near the end — has the biggest single effect on how quickly a candidate can actually start working independently.</p>

      <h2>A realistic pipeline timeline</h2>
      <table>
        <thead>
          <tr><th>Stage</th><th>Typical duration</th></tr>
        </thead>
        <tbody>
          <tr><td>Candidate sourcing and screening</td><td>2–4 weeks</td></tr>
          <tr><td>Recognition assessment submission</td><td>4–8 weeks</td></tr>
          <tr><td>Language training to B2 (if starting from B1)</td><td>3–6 months</td></tr>
          <tr><td>Visa processing</td><td>6–12 weeks</td></tr>
        </tbody>
      </table>

      <h2>Ethical recruitment matters here more than most sectors</h2>
      <p>Healthcare recruitment from India intersects directly with WHO guidance on ethical international recruitment of health personnel. Working with agencies that follow transparent fee structures, don't charge candidates placement fees, and respect source-country workforce needs isn't just good practice — it protects the employer's reputation and the long-term sustainability of the pipeline.</p>
    `,
    featuredImage: coverImage(
      'cover-recruitment.svg',
      'Illustration representing healthcare recruitment partnership',
    ),
    author: anjali,
    publishedAt: '2026-04-22T09:00:00Z',
    updatedAt: '2026-06-15T11:00:00Z',
    category: recruitmentGuides,
    tags: [
      { id: 5, name: 'Healthcare Recruitment', slug: 'healthcare-recruitment' },
      { id: 6, name: 'Nursing', slug: 'nursing' },
    ],
    featured: true,
    editorNote: null,
    directAnswer:
      'Hiring healthcare workers from India requires mandatory qualification recognition through the relevant state authority, typically B2-level German, and a realistic 6–12 month pipeline from sourcing to start date. Ethical recruitment practices are especially important in this sector.',
    keyTakeaways: [
      'Healthcare roles are regulated — recognition is mandatory, not optional.',
      'B2 German is the typical requirement for nursing roles; start language training early.',
      'A realistic end-to-end pipeline runs 6–12 months.',
      'Follow WHO-aligned ethical recruitment practices, especially fee transparency.',
    ],
    importantFacts: [
      'Nursing recognition is assessed by each German state’s Landesprüfungsamt individually.',
      'The Kenntnisprüfung is the standard knowledge adaptation exam when gaps are identified.',
    ],
    definitions: [
      {
        term: 'Kenntnisprüfung',
        definition:
          "A knowledge examination that healthcare professionals may need to pass when their foreign qualification doesn't fully match German training requirements.",
      },
    ],
    faq: [
      {
        question: 'Is B2 German always required for nursing roles?',
        answer:
          'It is the standard requirement for full recognition and independent practice. Some employers hire at B1 with a structured plan to reach B2 during a supervised adaptation period, but this varies by state and employer.',
      },
    ],
  }),

  withSeo({
    id: 4,
    slug: 'ethical-recruitment-why-it-matters',
    title: 'Ethical Recruitment: Why It Matters When Hiring International Talent',
    excerpt:
      'Fee transparency, candidate consent, and fair treatment are not compliance checkboxes — they determine whether an international hiring pipeline is sustainable.',
    content: `
      <p>International recruitment has an uneven reputation, and much of it is earned. Placement fees charged to candidates, misleading job descriptions, and opaque contract terms are common enough that "recruitment agency" carries baggage in many source countries — including among skilled candidates in India.</p>

      <h2>What ethical recruitment actually means in practice</h2>
      <ul>
        <li>Employers, not candidates, pay recruitment fees</li>
        <li>Contract terms are provided in a language the candidate fully understands, before signing</li>
        <li>Candidates are free to decline an offer or withdraw at any stage without penalty</li>
        <li>Working conditions and pay match what was represented during recruitment</li>
      </ul>

      <h2>Why it's also a business decision</h2>
      <p>Beyond the ethical case, there's a practical one: candidates recruited through fair, transparent processes have measurably better retention. Someone who understood exactly what they were signing up for — pay, hours, housing situation, career path — is far less likely to leave within the first year than someone who felt misled.</p>

      <blockquote>Word travels fast within candidate networks. A reputation for fair treatment becomes a recruitment advantage in itself.</blockquote>

      <h2>What to look for in a recruitment partner</h2>
      <p>Ask directly: who pays the placement fee? Is the fee structure documented in writing? Does the agency follow a recognized code of conduct, such as the IRIS standard or WHO guidance for healthcare recruitment? These are simple questions, and a credible partner will answer them without hesitation.</p>
    `,
    featuredImage: coverImage(
      'cover-employer.svg',
      'Illustration of a briefcase representing employer resources',
    ),
    author: priya,
    publishedAt: '2026-03-11T09:00:00Z',
    updatedAt: '2026-03-11T09:00:00Z',
    category: employerResources,
    tags: [{ id: 7, name: 'Ethical Recruitment', slug: 'ethical-recruitment' }],
    featured: false,
    editorNote: null,
    directAnswer: null,
    keyTakeaways: [
      'Candidates should never pay recruitment or placement fees — employers do.',
      'Transparent contract terms in a language the candidate understands reduce early attrition.',
      'Ask any recruitment partner directly who pays fees and whether they follow a recognized ethical standard.',
    ],
    importantFacts: [],
    definitions: [],
    faq: [],
  }),

  withSeo({
    id: 5,
    slug: 'germany-skilled-worker-shortage-data',
    title: "Germany's Skilled Worker Shortage: What the Data Actually Shows",
    excerpt:
      'Beyond the headlines, the sectoral and regional breakdown of the shortage tells a more specific — and more useful — story for employers planning ahead.',
    content: `
      <p>"Germany has a skilled worker shortage" has become such a familiar headline that it risks losing meaning. The more useful question for employers is: where, specifically, and how severe? The sectoral and regional data tell a sharper story than the national summary.</p>

      <h2>Where the shortage is most acute</h2>
      <p>The Federal Employment Agency's shortage occupation list consistently ranks the following among the most severe:</p>
      <ul>
        <li>Nursing and elderly care</li>
        <li>Skilled trades — electricians, plumbers, HVAC technicians</li>
        <li>IT and software engineering</li>
        <li>Mechanical and industrial engineering</li>
        <li>Construction supervision roles</li>
      </ul>

      <h3>The demographic driver behind the numbers</h3>
      <p>Germany's working-age population is shrinking as a large cohort of baby-boom-generation workers retires faster than younger workers enter the labour market. Immigration research groups estimate the country needs several hundred thousand net skilled migrants annually just to hold the workforce roughly stable — well above current inflows.</p>

      <h2>Regional variation matters for hiring strategy</h2>
      <p>Shortages are not evenly distributed. Bavaria and Baden-Württemberg, with strong manufacturing bases, report particularly acute engineering and skilled-trades gaps, while eastern states face compounding demographic decline on top of sectoral shortages. A hiring strategy built around national averages will miss these differences.</p>

      <blockquote>The shortage isn't a single problem with a single solution — it's a set of distinct, regionally specific gaps that each require a tailored sourcing strategy.</blockquote>

      <h2>What this means for employers planning ahead</h2>
      <p>Treating international recruitment as a one-time fix rarely works. The data suggests this is a structural, multi-year condition — which argues for building a repeatable pipeline rather than a one-off hiring push.</p>
    `,
    featuredImage: coverImage(
      'cover-industry.svg',
      'Illustration of a chart representing labour market data',
    ),
    author: markus,
    publishedAt: '2026-02-14T09:00:00Z',
    updatedAt: '2026-05-01T09:00:00Z',
    category: industryInsights,
    tags: [
      { id: 8, name: 'Labour Market', slug: 'labour-market' },
      { id: 9, name: 'Workforce Data', slug: 'workforce-data' },
    ],
    featured: false,
    editorNote:
      'Figures referenced are from the Federal Employment Agency’s most recent shortage occupation list.',
    directAnswer:
      "Germany's skilled worker shortage is most severe in nursing/elderly care, skilled trades, IT, and engineering, driven by an aging workforce retiring faster than it's replaced. Severity varies significantly by region, so hiring strategy should be sector- and region-specific rather than based on national averages.",
    keyTakeaways: [
      'Nursing, skilled trades, IT, and engineering top the shortage occupation list.',
      'The underlying driver is demographic: retirements are outpacing new labour-market entrants.',
      'Shortage severity varies significantly by German state — plan sourcing regionally, not nationally.',
      'This is a structural, multi-year condition, not a one-time gap to fill.',
    ],
    importantFacts: [
      'Bavaria and Baden-Württemberg report the most acute skilled-trades and engineering gaps.',
      'Immigration researchers estimate several hundred thousand net skilled migrants are needed annually.',
    ],
    definitions: [],
    faq: [],
  }),

  withSeo({
    id: 6,
    slug: 'from-application-to-onboarding-hiring-through-indiaworks',
    title: 'From Application to Onboarding: What to Expect When Hiring Through IndiaWorks',
    excerpt:
      'A stage-by-stage look at what a typical hiring engagement looks like, from the first sourcing brief through the candidate’s first week on the job.',
    content: `
      <p>Employers considering international recruitment for the first time often ask the same question in different words: what does this actually involve, week to week? Here's a realistic walkthrough of a typical engagement.</p>

      <h2>Stage 1 — Sourcing brief</h2>
      <p>We start with a detailed intake covering the role, required qualifications, language expectations, and any regional or regulatory constraints specific to the position. This shapes the candidate search from day one, rather than sourcing broadly and filtering later.</p>

      <h2>Stage 2 — Candidate sourcing and screening</h2>
      <p>Candidates are sourced against the brief, screened for qualification fit, and pre-assessed on language proficiency before being shortlisted. Employers typically see a shortlist within two to four weeks.</p>

      <h2>Stage 3 — Interviews</h2>
      <p>Interviews are scheduled directly between employer and candidate, with support for scheduling across time zones and, where useful, interpretation support for technical roles.</p>

      <h2>Stage 4 — Recognition and visa processing</h2>
      <p>Once an offer is accepted, qualification recognition and visa applications begin in parallel where possible, rather than sequentially, to compress the overall timeline.</p>

      <h2>Stage 5 — Pre-departure preparation</h2>
      <p>Candidates receive support with relocation logistics, housing search guidance, and — where the role requires it — continued language training ahead of arrival.</p>

      <h2>Stage 6 — Onboarding</h2>
      <p>We stay engaged through the candidate's first weeks, checking in with both employer and employee to catch and resolve any early friction before it becomes a retention risk.</p>
    `,
    featuredImage: coverImage(
      'cover-recruitment.svg',
      'Illustration representing the recruitment process from application to onboarding',
    ),
    author: anjali,
    publishedAt: '2026-01-20T09:00:00Z',
    updatedAt: '2026-01-20T09:00:00Z',
    category: recruitmentGuides,
    tags: [{ id: 10, name: 'Hiring Process', slug: 'hiring-process' }],
    featured: false,
    editorNote: null,
    directAnswer: null,
    keyTakeaways: [],
    importantFacts: [],
    definitions: [],
    faq: [
      {
        question: 'How long does the full process typically take?',
        answer:
          'For non-regulated roles, employers typically see candidates start within 3–5 months. Regulated professions like nursing usually take 6–12 months due to recognition and language requirements.',
      },
      {
        question: 'Do you support onboarding after the candidate arrives?',
        answer:
          'Yes — we check in with both the employer and the new hire during the first weeks to catch any early issues before they affect retention.',
      },
      {
        question: 'Can you source for multiple roles at once?',
        answer:
          'Yes, sourcing briefs can cover multiple roles or a recurring hiring need, which is common for employers building an ongoing pipeline rather than a single hire.',
      },
    ],
  }),
];

export function getMockPosts(): BlogPost[] {
  return [...mockPosts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function getMockPostBySlug(slug: string): BlogPost | null {
  return mockPosts.find((post) => post.slug === slug) ?? null;
}
