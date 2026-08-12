# Product Requirements Document (PRD)

## 1. Project Overview

We are rebuilding the website using a **Headless WordPress + Astro** architecture.

The new WordPress installation will be used **only as the backend/CMS** for managing website content. The public-facing website will be completely developed using **Astro**.

### Architecture

```text
                 USERS
                   │
                   ▼
          ┌─────────────────┐
          │  Astro Frontend │
          │   Main Domain   │
          └────────┬────────┘
                   │
                   │ API
                   ▼
          ┌─────────────────┐
          │ WordPress CMS   │
          │   Subdomain     │
          └─────────────────┘
                   │
          ┌────────┴─────────┐
          │                  │
        Posts               FAQs
```

Example:

```text
Frontend:
https://example.com

WordPress:
https://wp.example.com
```

The actual domain names will be configured later.

---

# 2. Project Objectives

The primary objectives are:

1. Build a high-performance frontend using Astro.
2. Use WordPress only for content management.
3. Completely remove dependency on Elementor for the new frontend.
4. Create reusable Astro templates/components.
5. Start development with:

   * Blog
   * FAQ
   * Blog listing
   * Blog detail
   * FAQ listing/detail or FAQ sections
6. Establish the SEO architecture before designing the main website pages.
7. Build a scalable content architecture for future pages.
8. Support multilingual functionality in the architecture.
9. Preserve SEO value from the existing website.
10. Make the frontend fast, lightweight and maintainable.

---

# 3. Current WordPress Setup

A **new WordPress installation** has been created.

Content from the previous WordPress website has been imported into the new installation.

Currently imported:

* Blog posts
* FAQ content

The new WordPress installation will NOT use:

* Elementor
* Hello Elementor theme for frontend rendering
* Elementor templates
* Elementor page layouts

WordPress will primarily act as a:

> Headless CMS / Content Management System

The frontend presentation will be completely controlled by Astro.

---

# 4. Product Scope

## Phase 1 — Foundation

Set up:

* Astro project
* TypeScript
* Tailwind CSS
* Git
* Environment variables
* API integration
* WordPress content layer
* SEO foundation
* Image handling
* Global configuration

---

# 5. WordPress Requirements

WordPress should be configured as a clean CMS.

## 5.1 Content Types

The initial content model should include:

### Posts

Used for:

* Blog articles
* News
* Insights
* Educational content

Required fields:

* Title
* Slug
* Featured image
* Excerpt
* Content
* Author
* Published date
* Modified date
* Categories
* Tags
* SEO title
* Meta description
* Canonical URL
* Featured/primary category

---

## 5.2 FAQ

FAQs should exist as a dedicated content type.

Recommended structure:

```text
FAQ
├── Question
├── Answer
├── Slug
├── Category
├── Order
├── Status
├── SEO fields (if required)
└── Modified date
```

If FAQs are currently imported as a custom post type, retain that structure.

If not, create a dedicated FAQ custom post type rather than storing all FAQs as normal WordPress pages.

---

# 6. WordPress API

The Astro application must communicate with WordPress through an API.

Preferred approach:

### Option A — WPGraphQL

Recommended if the WordPress content model will become complex.

Potential API structure:

```text
Astro
  ↓
GraphQL
  ↓
WordPress
```

Alternative:

### Option B — WordPress REST API

REST API can be used if the content structure is relatively simple.

Before implementation, evaluate the existing imported content and determine whether WPGraphQL or REST API provides the cleaner long-term architecture.

The API layer must be centralized.

Do NOT make direct API requests from every Astro component.

---

# 7. Astro Project Architecture

The project should be structured for long-term scalability.

Recommended structure:

```text
src/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── blog/
│   ├── faq/
│   ├── navigation/
│   ├── seo/
│   └── ui/
│
├── layouts/
│   ├── BaseLayout.astro
│   ├── BlogLayout.astro
│   └── PageLayout.astro
│
├── pages/
│   ├── index.astro
│   ├── blog/
│   │   ├── index.astro
│   │   └── [slug].astro
│   │
│   └── faq/
│       └── index.astro
│
├── lib/
│   ├── wordpress/
│   ├── api/
│   ├── seo/
│   └── utils/
│
├── types/
│
├── data/
│
├── styles/
│
└── config/
```

The structure can be adjusted if Astro best practices suggest a better approach.

---

# 8. Development Phase 1 — WordPress API Integration

Before creating the visual website, establish the data connection.

The Astro application should be able to retrieve:

### Posts

* All posts
* Individual post by slug
* Categories
* Tags
* Authors
* Featured images
* Published date
* Modified date

### FAQs

* All FAQs
* FAQ by slug if required
* FAQ categories
* FAQ ordering
* FAQ content

The API layer should include TypeScript types.

Example conceptual structure:

```text
WordPress API
      │
      ▼
Data fetching layer
      │
      ▼
TypeScript data models
      │
      ▼
Astro components
```

---

# 9. Development Phase 2 — Global Website Foundation

Before designing individual pages, create reusable global components.

## Header

The header should support:

* Logo
* Primary navigation
* Dropdown/mega menu if required
* Language switcher
* CTA
* Mobile navigation

## Footer

The footer should support:

* Logo
* Navigation
* Important links
* Social links
* Contact information
* Legal pages
* Copyright

## Global Components

Create reusable components for:

* Buttons
* Cards
* Breadcrumbs
* Container
* Section
* Images
* Links
* Typography
* Forms
* Icons

Do not duplicate HTML/CSS between pages.

---

# 10. Development Phase 3 — Blog System

Blog development is the first major frontend feature.

## 10.1 Blog Listing Page

URL:

```text
/blog/
```

The page should display:

* Page title
* Intro/description
* Featured/latest article
* Blog cards
* Featured images
* Categories
* Published date
* Excerpt
* Pagination/load more if required

Example:

```text
/blog/
       │
       ├── Featured Article
       │
       ├── Article Card
       ├── Article Card
       ├── Article Card
       └── ...
```

---

# 11. Blog Detail Template

URL:

```text
/blog/[slug]/
```

Each blog post should dynamically generate an Astro page.

Template should include:

* Breadcrumb
* Category
* Title
* Author
* Published date
* Updated date
* Featured image
* Article content
* Table of contents where appropriate
* Related articles
* CTA
* Social sharing
* FAQ section where applicable

The template must be reusable.

A new WordPress post should automatically become available through the Astro website without manually creating a new Astro page.

---

# 12. Blog SEO Requirements

Each blog page must dynamically generate:

```text
<title>
<meta name="description">
<link rel="canonical">
Open Graph
Twitter/X metadata
```

Structured data should support:

```text
Article
BreadcrumbList
Organization
```

where applicable.

Blog URLs should remain clean:

```text
/blog/article-name/
```

Avoid:

```text
/blog/?p=123
```

---

# 13. Blog Content Rendering

WordPress content should be converted into clean frontend HTML.

Do not simply render Elementor HTML.

The new system should support standard WordPress content such as:

* Headings
* Paragraphs
* Lists
* Images
* Links
* Tables
* Blockquotes
* Embedded media
* Code blocks if required

If existing imported posts contain Elementor-specific markup, identify those posts before implementation and create a migration/cleanup strategy.

---

# 14. Development Phase 4 — FAQ System

Create a reusable FAQ system.

## FAQ Listing

Potential URL:

```text
/faq/
```

The page should contain:

* FAQ heading
* Introductory content
* FAQ categories
* Accordion/list
* Search/filter if required

Example:

```text
Frequently Asked Questions

[Category 1]
  Q1
  Q2
  Q3

[Category 2]
  Q1
  Q2
```

---

# 15. FAQ Component

Create a reusable component:

```text
<FAQ />
```

It should be usable on:

* Homepage
* Product pages
* Service pages
* Blog pages
* Dedicated FAQ page
* Landing pages

The component should receive FAQ data from WordPress.

Example conceptual usage:

```text
Page
 └── FAQ Section
       ├── Question
       ├── Answer
       ├── Question
       └── Answer
```

---

# 16. FAQ SEO

Where appropriate, implement structured data.

Important:

Do not automatically add FAQPage schema to every FAQ accordion.

Only use FAQ structured data where the content and Google's current eligibility guidelines support it.

The frontend should still have:

* Semantic HTML
* Crawlable questions and answers
* Proper headings
* Internal links

---

# 17. Main Page Development

After Blog and FAQ systems are stable, begin developing the main website pages.

Recommended order:

```text
1. Global Header
2. Global Footer
3. Homepage
4. About
5. Product/Service pages
6. Category pages
7. Landing pages
8. Contact
9. Other static pages
```

Each page should be created using reusable Astro components.

---

# 18. Page Builder Philosophy

The new frontend should NOT reproduce Elementor.

Instead:

```text
WordPress
    ↓
Content
    ↓
API
    ↓
Astro
    ↓
Reusable components
    ↓
Frontend
```

Astro should control:

* Layout
* Design
* Typography
* Responsive behavior
* Animations
* Components
* Performance
* SEO

WordPress should control:

* Content
* Blog
* FAQs
* Authors
* Categories
* Media
* Structured CMS data

---

# 19. Multilingual Architecture

The website should be designed for multilingual support from the beginning even if all languages are not implemented in Phase 1.

Recommended URL architecture:

```text
/en/
 /blog/
 /faq/

 /de/
 /blog/
 /faq/

 /fr/
 /blog/
 /faq/
```

Actual locale structure should be finalized after deciding how translations will be managed in WordPress.

The architecture must support:

* Language-specific URLs
* Language switcher
* hreflang
* Localized title
* Localized meta description
* Localized content
* Canonical URLs
* Localized sitemap
* Open Graph metadata

Do not hard-code English content into components.

---

# 20. SEO Migration Strategy

SEO must be considered before launching the Astro website.

Create a URL mapping document:

| Old URL     | New URL      | Status   |
| ----------- | ------------ | -------- |
| Old URL     | New URL      | 301      |
| Old URL     | Same URL     | Preserve |
| Deleted URL | Relevant URL | 301/410  |

Preserve existing URLs wherever possible.

Audit:

* Existing indexed URLs
* Meta titles
* Meta descriptions
* Canonical URLs
* H1 structure
* Internal links
* Images
* Alt text
* Schema
* Sitemap
* Robots.txt
* Redirects

Do not launch until URL migration and redirects have been tested.

---

# 21. Performance Requirements

The Astro frontend should prioritize:

* Minimal JavaScript
* Static generation wherever possible
* Optimized images
* Responsive images
* Lazy loading
* WebP/AVIF where appropriate
* Font optimization
* CSS optimization
* Component-level hydration only when required

Use Astro's strengths instead of turning the application into a traditional JavaScript-heavy SPA.

---

# 22. Security Requirements

WordPress should not expose unnecessary administrative functionality to the public frontend.

Requirements:

* No WordPress admin credentials in Astro
* No database credentials in Astro
* No private API keys in client-side code
* Use environment variables
* Keep `.env` out of Git
* Configure CORS appropriately
* Restrict authenticated APIs where required
* Keep WordPress and plugins updated

The public Astro website should not depend on WordPress frontend rendering.

---

# 23. Image Architecture

Images should be served efficiently.

The system should determine:

* Where WordPress media is hosted
* How Astro retrieves image URLs
* Image dimensions
* Responsive image handling
* Lazy loading
* Alt text
* WebP/AVIF support

Avoid downloading every WordPress image into the Astro repository.

WordPress should remain the media source unless there is a specific CDN/image-hosting strategy.

---

# 24. Analytics & Tracking

The new Astro website should support:

* Google Analytics 4
* Google Tag Manager
* Google Search Console
* Conversion tracking
* Meta Pixel if required

Tracking should be implemented independently from WordPress.

Ensure SPA-style navigation, if any, does not cause incorrect pageview tracking.

---

# 25. Testing Requirements

Before launch, test:

### Functional

* Navigation
* Blog listing
* Blog detail
* FAQ
* Search/filter
* Forms
* Language switching
* Mobile navigation

### SEO

* Titles
* Meta descriptions
* Canonicals
* H1
* Schema
* Sitemap
* Robots.txt
* hreflang
* Redirects

### Performance

Test using:

* Lighthouse
* PageSpeed Insights
* Core Web Vitals

### Devices

Test:

* Desktop
* Tablet
* Mobile

### Browsers

Test:

* Chrome
* Safari
* Firefox
* Edge

---

# 26. Development Workflow

Use Git from the beginning.

Recommended branches:

```text
main
develop

feature/wordpress-api
feature/blog
feature/faq
feature/header
feature/homepage
feature/multilingual
feature/seo
```

Each feature should be developed independently and merged after testing.

---

# 27. Environment Variables

Create:

```text
.env
.env.example
```

Example:

```text
PUBLIC_SITE_URL=
WORDPRESS_URL=
WORDPRESS_API_URL=
WORDPRESS_GRAPHQL_URL=
```

Never commit production secrets.

---

# 28. Deployment Architecture

Final architecture should be:

```text
                 INTERNET
                    │
                    ▼
            example.com
                    │
                    ▼
              ASTRO SITE
                    │
                    │ API
                    ▼
             wp.example.com
                    │
                    ▼
              WORDPRESS
                    │
                    ▼
               DATABASE
```

The exact hosting provider can be finalized after development.

Cloudflare is optional and should not be treated as a mandatory dependency.

---

# 29. Phase-Based Development Plan

## Phase 1 — Project Setup

* Astro setup
* TypeScript
* Tailwind
* Git
* Environment configuration
* Code quality tools

## Phase 2 — WordPress API

* API selection
* API integration
* TypeScript models
* Posts
* FAQs
* Media

## Phase 3 — Design System

* Typography
* Containers
* Buttons
* Cards
* Spacing
* Colors
* Responsive system

## Phase 4 — Global Components

* Header
* Footer
* Navigation
* Breadcrumb
* SEO component

## Phase 5 — Blog

* Blog listing
* Blog card
* Blog detail
* Categories
* Related posts
* Pagination
* Blog SEO

## Phase 6 — FAQ

* FAQ listing
* FAQ accordion
* FAQ categories
* FAQ component
* FAQ SEO

## Phase 7 — Main Pages

* Homepage
* About
* Services/products
* Other pages

## Phase 8 — Multilingual

* Locale routing
* Translations
* Language switcher
* hreflang
* Localized SEO

## Phase 9 — SEO Migration

* URL mapping
* Redirects
* Metadata
* Sitemap
* Schema
* Internal linking

## Phase 10 — Testing

* Functional QA
* Mobile QA
* SEO QA
* Performance QA
* Accessibility QA

## Phase 11 — Production

* Build
* Deploy
* DNS
* SSL
* Analytics
* Search Console
* Final monitoring

---

# 30. Success Criteria

The project will be considered successful when:

* Astro completely controls the public frontend.
* WordPress is used only as the CMS.
* Elementor is not required for the frontend.
* Blog posts can be created/updated from WordPress and automatically appear on Astro.
* FAQs can be created/updated from WordPress and automatically appear on Astro.
* Reusable components are used throughout the frontend.
* SEO metadata is dynamically generated.
* Existing important URLs are preserved or properly redirected.
* Multilingual architecture is ready for implementation.
* The website passes functional and responsive testing.
* Core Web Vitals are optimized.
* The project can be maintained without modifying WordPress frontend templates.

---

# 31. Immediate Next Step

Do NOT start designing the entire website yet.

The first implementation milestone should be:

```text
NEW WORDPRESS
      ↓
API CONNECTION
      ↓
ASTRO PROJECT
      ↓
GLOBAL CONFIGURATION
      ↓
BLOG API
      ↓
BLOG LISTING
      ↓
BLOG DETAIL TEMPLATE
      ↓
FAQ API
      ↓
FAQ TEMPLATE
      ↓
SEO FOUNDATION
```

Once these systems are working correctly, use them as the foundation for designing the remaining website pages.

The goal is to build the **content architecture and reusable frontend system first**, rather than recreating the old Elementor website page-by-page.
