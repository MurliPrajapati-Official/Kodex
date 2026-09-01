import { Product } from '../types';

export const DIGITAL_PRODUCTS: Product[] = [
  {
    id: 'web-design-ui-ux-bookmarks-toolkit',
    sku: 'RES-UIUX-001',
    name: 'Curated Web Design, UI/UX & Developer Resource Master Database',
    tagline: 'The definitive private directory of 32+ elite UI component libraries, 3D web portals, GSAP motion suites, and production templates.',
    category: 'templates',
    price: 150,
    originalPrice: 499,
    badge: 'Featured Bestseller',
    description: `Stop wasting dozens of hours searching for high-end web inspiration, obscure UI component repos, and animation libraries. This curated master resource directory gives you immediate access to the secret toolkits top creative agencies and elite front-end engineers rely on.

Includes vetted copy-paste UI component libraries, 3D web inspiration galleries, high-performance animation engines, responsive dashboard & website templates, design system guidelines, automated color palette tools, clean asset extractors, and commercial typography collections.

Unlock instant access to the live Google Docs database with direct bookmarks, lifetime updates, and permanent cloud vault synchronization.`,
    compatibility: 'Live Google Docs Link • Web, React, Next.js, Tailwind CSS, Shopify, Figma',
    fileSizeOrTokens: '32+ Vetted Resources • Live Google Doc • Lifetime Updates',
    deliverables: [
      'Immediate Google Docs Live Master Document Access Link',
      'Categorized 8-Pillar Directory with Descriptions & Use-Cases',
      'One-Click Direct High-Speed Redirects to All 32+ Resources',
      'Permanent Digital Cloud Vault Synchronization',
      'Free Lifetime Updates as New Web Tools Are Added'
    ],
    features: [
      'Curated specifically for modern web creators, agency founders, freelance designers, and full-stack developers',
      'Covers every production phase: discovery, components, physics motion, templates, palettes, and typography',
      'Permanent one-click access preserved in your account Vault'
    ],
    previewContent: {
      type: 'template',
      sampleText: `KODEX CURATED WEB DESIGN & DEVELOPER RESOURCE DATABASE (PREVIEW)
========================================================================

[LOCKED] Pillar 1: Interactive UI Component Repositories (7 Elite Libraries)
[LOCKED] Pillar 2: 3D Website Inspiration & Immersive Galleries (7 Portals)
[LOCKED] Pillar 3: Animation Physics, Smooth Scroll & Motion (4 Engines)
[LOCKED] Pillar 4: Website Templates & Dashboard Architectures (4 Kits)
[LOCKED] Pillar 5: Design Systems & AI Visual UX Analyzers (2 Hubs)
[LOCKED] Pillar 6: Color Harmony, Contrast & Palette Extractors (3 Tools)
[LOCKED] Pillar 7: Studio Graphics & Transparent Asset Generators (4 Tools)
[LOCKED] Pillar 8: Typography Vaults & Specimen Downloads (2 Sources)

[Direct live Google Docs master document link and full URLs are unlocked immediately upon purchase]`,
      techStack: ['React', 'Tailwind CSS', 'Figma', 'GSAP', 'Next.js', 'Vite', 'Three.js'],
      instructions: 'Purchase to unlock the full live Google Docs master document and direct bookmarks.'
    },
    fullPayload: {
      downloadLink: 'https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link',
      rawPrompt: `WEB DESIGN / UI-UX MASTER RESOURCE DIRECTORY:
Access the complete live document here:
https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link

Includes 8 pillars covering 32+ vetted tools across UI Components, 3D Inspiration, GSAP Animation, Templates, Design Systems, Color Palettes, Graphics, and Typography.`,
      accessKeyInstructions: 'Click "Open Resources Document (Google Docs)" to open the full resource database.'
    },
    license: 'Personal & Commercial Development License (Unlimited personal/client projects)',
    rating: 4.9,
    reviewsCount: 624,
    salesCount: 2480
  }
];

// Curated 8-Pillar Breakdown for the Master Database (Teaser & Unlocked views)
export interface ResourcePillar {
  pillarNumber: number;
  category: string;
  countBadge: string;
  headline: string;
  valueProposition: string;
  keyHighlights: string[];
  unlockedItems: {
    name: string;
    description: string;
    url: string;
  }[];
}

export const RESOURCE_PILLARS: ResourcePillar[] = [
  {
    pillarNumber: 1,
    category: 'UI Component Repositories',
    countBadge: '7 Elite Libraries',
    headline: 'Copy-Paste Interactive React & Tailwind Components',
    valueProposition: 'Polished micro-interactions, animated widgets, and copy-paste component systems that make apps look world-class instantly.',
    keyHighlights: [
      'Animated and interactive React UI components with physics',
      'Community-crafted modern full-stack web elements',
      'Lightweight Framer Motion + Tailwind CSS open-source kits',
      'Embeddable interactive widgets and pre-styled design systems'
    ],
    unlockedItems: [
      { name: 'React Bits', description: 'Animated and interactive UI components for React websites.', url: 'https://reactbits.dev/' },
      { name: '21st.dev', description: 'Community-made UI components for modern web apps.', url: 'https://21st.dev/' },
      { name: '21st.dev Featured', description: 'Curated featured UI components for rapid implementation.', url: 'https://21st.dev/community/components/featured' },
      { name: 'Animate UI', description: 'Animated React + Tailwind + Motion open-source components.', url: 'https://github.com/imskyleen/animate-ui' },
      { name: 'Untitled UI', description: 'Massive UI component and design-system library.', url: 'https://www.untitledui.com/' },
      { name: 'Common Ninja', description: 'Embeddable website widgets and functional plugins.', url: 'https://www.commoninja.com/' },
      { name: 'Fouita', description: 'Interactive website widgets for web applications.', url: 'https://fouita.com/' }
    ]
  },
  {
    pillarNumber: 2,
    category: 'Website Design & 3D Inspiration',
    countBadge: '7 Curated Galleries',
    headline: 'Award-Winning 3D Experiences & Layout Vaults',
    valueProposition: 'High-end 3D website inspirations, creative layouts, micro-interactions, and high-converting hero sections.',
    keyHighlights: [
      'Awwwards-level 3D WebGL and Three.js immersive website galleries',
      'Real-world UI styles and design patterns from top SaaS products',
      'Minimalist visual aesthetics, spacious typography & balance guides',
      'Delightful micro-interactions and high-converting hero section layouts'
    ],
    unlockedItems: [
      { name: 'Awwwards 3D Websites', description: 'High-end 3D website inspiration and creative layouts.', url: 'https://www.awwwards.com/websites/3d/' },
      { name: 'Refero Styles', description: 'Real-world UI styles across top SaaS and digital products.', url: 'https://styles.refero.design/' },
      { name: 'Minimal Gallery', description: 'Minimal website design inspiration and clean layouts.', url: 'https://minimal.gallery/' },
      { name: 'Design Spells', description: 'Web design micro-interactions and delightful effects.', url: 'https://designspells.com/' },
      { name: 'Supahero', description: 'Curated high-converting hero sections.', url: 'https://supahero.io/' },
      { name: 'GetLayers', description: 'Landing page interface design inspiration.', url: 'https://getlayers.ai/' },
      { name: 'MotionSites', description: 'Website motion and interactive design inspiration.', url: 'https://motionsites.com/' }
    ]
  },
  {
    pillarNumber: 3,
    category: 'Animation & Interaction Engines',
    countBadge: '4 Core Frameworks',
    headline: 'Smooth Scrolling Physics & Canvas Animation Suites',
    valueProposition: 'Battle-tested animation engines for scroll triggers, timeline animations, and interactive 3D canvas backgrounds.',
    keyHighlights: [
      'Industry-standard timeline and scroll-triggered animation engines',
      'Ultra-smooth physics-based inertial scrolling frameworks',
      'Interactive 3D WebGL animated background effects',
      'Playful hand-drawn and doodle-style animated UI controls'
    ],
    unlockedItems: [
      { name: 'GSAP', description: 'Advanced timeline animations and scroll-based web effects.', url: 'https://gsap.com/' },
      { name: 'Lenis', description: 'Smooth scrolling physics by Darkroom Engineering.', url: 'https://github.com/darkroomengineering/lenis' },
      { name: 'Vanta.js', description: 'Interactive 3D animated backgrounds using Three.js.', url: 'https://www.vantajs.com/' },
      { name: 'Drawably', description: 'Hand-drawn and doodle-style animated UI controls.', url: 'https://github.com/Danilaa1/drawably' }
    ]
  },
  {
    pillarNumber: 4,
    category: 'Website Templates & Codebases',
    countBadge: '4 Architecture Kits',
    headline: 'Production-Ready Landing & Admin Templates',
    valueProposition: 'Clean HTML5/Tailwind boilerplates, enterprise admin panels, and copy-paste Shopify Liquid sections.',
    keyHighlights: [
      'Responsive HTML/CSS baseline templates for rapid launching',
      'Tailwind CSS administrative dashboards and backend controls',
      'AI prompt-to-interface generation frameworks',
      'Drop-in Shopify liquid sections and theme extensions'
    ],
    unlockedItems: [
      { name: 'TemplateMo', description: 'Clean HTML and CSS website baseline templates.', url: 'https://templatemo.com/' },
      { name: 'TailAdmin', description: 'Tailwind CSS dashboard and admin-panel templates.', url: 'https://tailadmin.com/' },
      { name: 'v0', description: 'AI prompt-to-interface generation system.', url: 'https://v0.app/' },
      { name: 'LaunchTip Shopify Sections', description: 'Ready-made Shopify sections and Liquid code.', url: 'https://launchtip.com/free-shopify-sections-code' }
    ]
  },
  {
    pillarNumber: 5,
    category: 'Design Systems & AI Audits',
    countBadge: '2 Knowledge Hubs',
    headline: 'Design Reference Specs & AI Visual Evaluators',
    valueProposition: 'Comprehensive design system documentation and AI-powered interface audit engines.',
    keyHighlights: [
      'Curated design principles optimized for AI-assisted engineering',
      'Automated visual analysis for UX clarity, hierarchy, and aesthetics'
    ],
    unlockedItems: [
      { name: 'getdesign.md', description: 'Design-system resources for AI-assisted workflows.', url: 'https://getdesign.md/' },
      { name: 'DesignMeter', description: 'Automated website design and UX visual analysis.', url: 'https://designmeter.in/' }
    ]
  },
  {
    pillarNumber: 6,
    category: 'Colors & Palette Generators',
    countBadge: '3 Palette Tools',
    headline: 'Harmonious Color Palettes & Image Extractors',
    valueProposition: 'Intelligent color scheme generators, contrast ratio validators, and direct image palette sampling.',
    keyHighlights: [
      'Dynamic color harmony generator with instant export',
      'Trending designer color palettes curated by top UI artists',
      'One-click color extraction directly from uploaded images'
    ],
    unlockedItems: [
      { name: 'Coolors', description: 'Quickly generate and explore harmonious color palettes.', url: 'https://coolors.co/' },
      { name: 'Color Hunt', description: 'Curated color palettes for web and app design.', url: 'https://colorhunt.co/' },
      { name: 'Image Color Picker', description: 'Extract exact color palettes from photos and images.', url: 'https://imagecolorpicker.com/' }
    ]
  },
  {
    pillarNumber: 7,
    category: 'Graphics & Visual Assets',
    countBadge: '4 Media Generators',
    headline: 'Background Removers & High-Res Stock Assets',
    valueProposition: 'Automated background erasers, social graphic editors, free commercial stock photos, and transparent PNG libraries.',
    keyHighlights: [
      'One-click AI background removal for product and portrait photos',
      'Lightweight in-browser vector and social asset creator',
      'High-resolution commercial stock photos and video footage',
      'Massive database of transparent PNG cutout assets'
    ],
    unlockedItems: [
      { name: 'Remove Background', description: 'Automated background removal for product and UI images.', url: 'https://www.remove.bg/' },
      { name: 'Adobe Express', description: 'Design tool for quick visual and social graphics.', url: 'https://www.adobe.com/express/' },
      { name: 'Pexels', description: 'Free commercial stock photos and video footage.', url: 'https://www.pexels.com/' },
      { name: 'PNGWing', description: 'Transparent background PNG cutout library.', url: 'https://www.pngwing.com/' }
    ]
  },
  {
    pillarNumber: 8,
    category: 'Typography & Font Specimen Vaults',
    countBadge: '2 Typography Sources',
    headline: 'High-Quality Typefaces & Specimen Libraries',
    valueProposition: 'Curated font downloads, pairings, and typography specimens for clean digital interfaces.',
    keyHighlights: [
      'Comprehensive open and commercial font specimen download portal',
      'Dedicated modern typography specimens including timeless grotesques'
    ],
    unlockedItems: [
      { name: 'Font Download', description: 'Curated web and app typography downloads.', url: 'https://font.download/' },
      { name: 'Helvetica Neue Specimen', description: 'Typography specimen and font resource repository.', url: 'https://font.download/font/helvetica-neue-5' }
    ]
  }
];

export const SEARCH_RECOMMENDATIONS = [
  { label: 'All Items', query: '' },
  { label: 'UI Components', query: 'components' },
  { label: '3D Inspiration', query: '3d' },
  { label: 'Animation', query: 'animation' },
  { label: 'Templates', query: 'templates' }
];
