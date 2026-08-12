# Project Development Instructions

## Project

This is a headless WordPress + Astro website.

The project has two separate responsibilities:

### WordPress

WordPress is the CMS/backend.

It is used for:

* Managing blog posts
* Managing FAQs
* Managing future content types
* Managing media
* Managing authors
* Managing categories/taxonomies
* Managing multilingual content in the future

WordPress is NOT responsible for rendering the public website.

Do not use Elementor for the new frontend.

### Astro

Astro is responsible for:

* Public website frontend
* UI/UX
* Page layouts
* Components
* Performance
* Technical SEO
* AEO
* GEO
* Structured data
* Internal linking
* Metadata
* Routing
* Multilingual frontend
* Accessibility

Read `PRD.md` before making architectural decisions.

---

# Primary Business Objectives

The three primary objectives of this project are:

## 1. SEO

The website must be technically optimized for search engines.

Prioritize:

* Crawlability
* Indexability
* Semantic HTML
* Clean URL structures
* Metadata
* Canonical URLs
* XML sitemap
* Robots.txt
* Structured data
* Internal linking
* Breadcrumbs
* Page speed
* Core Web Vitals
* Image optimization
* Mobile performance
* Accessibility
* Proper heading hierarchy
* Content discoverability
* Redirect management
* Multilingual SEO
* hreflang

Do not implement SEO as an afterthought.

SEO must be considered while building every component and page.

---

# 2. AEO — Answer Engine Optimization

The website should be structured so that content can be easily understood and extracted by answer engines and AI-powered search systems.

Prioritize:

* Clear question-and-answer structures
* Concise answers
* Semantic HTML
* Strong heading hierarchy
* Definition-style content where appropriate
* FAQ structures
* Authoritative content
* Supporting context
* Entity relationships
* Structured data
* Breadcrumbs
* Author information
* Organization information
* Relevant internal linking

Do not keyword-stuff content for AEO.

Content should be useful, factual, well-structured and easy for machines to understand.

---

# 3. GEO — Generative Engine Optimization

Optimize the website's content and technical architecture for visibility and citation in generative search experiences.

Prioritize:

* Clear entity identification
* Authoritative source signals
* Organization information
* Author information
* Structured content
* Supporting evidence
* Original useful information
* Strong topical coverage
* Content relationships
* Internal linking
* Structured data
* Consistent terminology
* Accurate metadata

Avoid artificial or spammy optimization techniques.

The goal is to make the website a trustworthy and understandable source of information.

---

# Technical Principles

## Astro First

Prefer native Astro components.

Do not introduce React, Vue, Svelte or other frameworks unless there is a clear technical requirement.

Minimize client-side JavaScript.

Use Astro's static generation capabilities wherever possible.

Use SSR only when necessary.

---

# WordPress Architecture

WordPress should be treated as a headless CMS.

Do not depend on:

* Elementor
* WordPress themes
* WordPress frontend templates
* Elementor HTML
* Elementor CSS

The Astro frontend should consume structured WordPress content through an API.

Prefer WPGraphQL if it provides a clear advantage for the project's content model.

REST API is acceptable when it is simpler and more appropriate.

Do not add plugins without first explaining why they are required.

---

# API Architecture

Centralize all WordPress API communication.

Do NOT call WordPress APIs directly from random components.

Use a dedicated API/data layer.

Example:

src/lib/wordpress/

Components should receive structured data rather than knowing how WordPress APIs work.

---

# Content Architecture

The initial development priorities are:

1. Blog
2. FAQ
3. Reusable content components
4. SEO foundation
5. Main website pages

Do not start by recreating every old website page.

Build reusable systems first.

---

# Blog Requirements

The blog must support:

* Blog listing
* Blog detail
* Categories
* Tags where required
* Author
* Published date
* Modified date
* Featured image
* Related articles
* Breadcrumbs
* Article schema
* Canonical URLs
* Metadata
* Internal linking

Blog content should be generated dynamically from WordPress.

Creating a new post in WordPress should not require creating a new Astro file manually.

---

# FAQ Requirements

FAQs must be reusable.

An FAQ component should be usable on:

* Homepage
* Service pages
* Product pages
* Blog posts
* Landing pages
* Dedicated FAQ pages

FAQs should use semantic HTML.

Use structured data only where appropriate and compliant with current search engine guidelines.

---

# SEO Requirements

Every page should have a consistent SEO system.

Support:

* title
* description
* canonical
* robots
* Open Graph
* Twitter/X metadata
* structured data
* breadcrumbs
* hreflang
* sitemap
* robots.txt

Do not hard-code SEO metadata inside individual pages when a reusable SEO system can be used.

---

# Structured Data

Create reusable structured-data utilities/components.

Potential schemas include:

* Organization
* WebSite
* WebPage
* Article
* BreadcrumbList
* FAQPage where appropriate
* Product where applicable
* Service where applicable
* LocalBusiness where applicable

Only output schema that accurately represents visible page content.

Never generate misleading structured data.

---

# Multilingual

The architecture must be multilingual-ready.

Do not hard-code language-specific assumptions into reusable components.

Future requirements may include:

```text
/en/
/de/
/fr/
/it/
```

Support:

* localized URLs
* localized metadata
* hreflang
* canonical URLs
* language switcher
* localized sitemap
* translated content

---

# Performance

Performance is a core requirement.

Prioritize:

* Static HTML
* Minimal JavaScript
* Optimized images
* Responsive images
* Lazy loading
* Font optimization
* CSS optimization
* caching
* minimal hydration

Do not add JavaScript libraries unless necessary.

---

# Accessibility

All components should follow accessibility best practices.

Pay particular attention to:

* semantic HTML
* heading hierarchy
* keyboard navigation
* focus states
* alt text
* ARIA only when necessary
* color contrast
* form labels
* accessible navigation
* accessible FAQ accordion

---

# Security

Never expose:

* WordPress credentials
* API secrets
* database credentials
* private tokens

Use environment variables.

Never commit `.env`.

Maintain `.env.example`.

---

# Code Quality

Use:

* TypeScript
* ESLint
* Prettier
* reusable components
* meaningful naming
* clear types
* modular architecture

Avoid:

* duplicated code
* unnecessary abstractions
* huge components
* hard-coded API responses
* hard-coded content where WordPress should manage content

---

# Git

Use feature branches.

Example:

```text
main
develop

feature/wordpress-api
feature/blog
feature/faq
feature/seo
feature/header
feature/homepage
feature/multilingual
```

Do not make large unrelated changes in a single commit.

---

# Important Development Rule

Before implementing a significant architectural change:

1. Inspect the existing project.
2. Read `PRD.md`.
3. Explain the proposed approach.
4. Identify potential impact.
5. Ask for approval if the change affects architecture, WordPress structure, URLs, SEO or deployment.

Do not blindly execute instructions that could damage the project.

---

# Migration Rule

The old website is the reference for existing content and SEO.

Do not delete or change existing content without explicit approval.

Do not change URLs unnecessarily.

Before launch, create a URL migration/redirect strategy.

---

# Working Method

Work incrementally.

Preferred sequence:

```text
1. Analyze
2. Plan
3. Implement
4. Test
5. Review
6. Commit
```

Do not implement the entire website in one step.

After completing a feature, report:

* What was implemented
* Files changed
* Why they were changed
* Tests performed
* Any remaining issues
* Recommended next step
