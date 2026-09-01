import React, { useEffect } from 'react';
import { useRouter } from '../context/RouterContext';
import { DIGITAL_PRODUCTS } from '../data/products';

export const SEOHead: React.FC = () => {
  const { route } = useRouter();

  useEffect(() => {
    const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://kodex.pages.dev';
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';

    // Helper to safely set or create meta tag
    const setMetaTag = (selector: string, attrName: string, attrVal: string, content: string) => {
      let elem = document.querySelector(selector) as HTMLMetaElement | null;
      if (!elem) {
        elem = document.createElement('meta');
        elem.setAttribute(attrName, attrVal);
        document.head.appendChild(elem);
      }
      elem.setAttribute('content', content);
    };

    // Helper to safely set or create link tag (canonical)
    const setCanonicalLink = (href: string) => {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };

    // Helper to update JSON-LD script
    const setJsonLdScript = (id: string, data: object) => {
      let script = document.getElementById(id) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = id;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(data);
    };

    // 1. PRODUCT PAGE SEO
    if (route.type === 'product' && route.productId) {
      const product = DIGITAL_PRODUCTS.find((p) => p.id === route.productId);

      if (product) {
        const canonicalUrl = `${siteUrl}/product/${product.id}`;
        const title = `${product.name} — ₹${product.price} | KODEX Website Assets`;
        const description = `${product.tagline} Instant Google Docs master link, 32+ vetted tools, commercial license, and lifetime vault synchronization.`;
        const ogImage = `${siteUrl}/og-image.svg`;

        // Update Title & Core Meta
        document.title = title;
        setMetaTag('meta[name="description"]', 'name', 'description', description);
        setMetaTag('meta[name="keywords"]', 'name', 'keywords', `website assets, ${product.category}, developer toolkits, UI UX components, prompt vaults, ${product.name}`);
        setCanonicalLink(canonicalUrl);

        // Open Graph Tags (Product Specific)
        setMetaTag('meta[property="og:title"]', 'property', 'og:title', `${product.name} — KODEX`);
        setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
        setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
        setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'product');
        setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
        setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'KODEX Digital Store');
        setMetaTag('meta[property="product:price:amount"]', 'property', 'product:price:amount', product.price.toString());
        setMetaTag('meta[property="product:price:currency"]', 'property', 'product:price:currency', 'INR');

        // Twitter Card Tags
        setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
        setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', `${product.name} — KODEX`);
        setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
        setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

        // Product Schema.org JSON-LD Rich Snippet for Google Search
        setJsonLdScript('product-jsonld', {
          '@context': 'https://schema.org/',
          '@type': 'Product',
          name: product.name,
          image: ogImage,
          description: product.description,
          sku: product.sku,
          brand: {
            '@type': 'Brand',
            name: 'KODEX'
          },
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            priceCurrency: 'INR',
            price: product.price,
            priceValidUntil: '2027-12-31',
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: {
              '@type': 'Organization',
              name: 'KODEX'
            }
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating.toString(),
            reviewCount: product.reviewsCount.toString(),
            bestRating: '5',
            worstRating: '1'
          }
        });

        // BreadcrumbList Schema
        setJsonLdScript('breadcrumb-jsonld', {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Store',
              item: `${siteUrl}/`
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Website Assets',
              item: `${siteUrl}/catalog`
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.name,
              item: canonicalUrl
            }
          ]
        });

        return;
      }
    }

    // 2. DEFAULT CATALOG / HOMEPAGE SEO
    const homeTitle = 'KODEX — Digital Products, Website Assets & Developer Toolkits';
    const homeDescription = 'Minimalist neo-brutalist storefront for curated website assets, UI/UX component databases, prompt vaults, architecture blueprints, and production engineering toolkits.';
    const homeCanonical = `${siteUrl}/`;
    const homeOgImage = `${siteUrl}/og-image.svg`;

    document.title = homeTitle;
    setMetaTag('meta[name="description"]', 'name', 'description', homeDescription);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', 'website assets, web design assets, UI UX database, developer toolkits, react components, prompt vault, Kodex');
    setCanonicalLink(homeCanonical);

    // Open Graph Tags
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', homeTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', homeDescription);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', homeCanonical);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', homeOgImage);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'KODEX');

    // Twitter Cards
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', homeTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', homeDescription);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', homeOgImage);

    // Organization & WebSite Search Action Schema
    setJsonLdScript('website-jsonld', {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: siteUrl,
          name: 'KODEX',
          alternateName: ['Kodex Store', 'Kodex Website Assets', 'KODEX Digital Assets'],
          description: homeDescription,
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${siteUrl}/catalog?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
          }
        },
        {
          '@type': 'Organization',
          '@id': `${siteUrl}/#organization`,
          name: 'KODEX',
          url: siteUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}/logo.svg`
          }
        },
        {
          '@type': 'ItemList',
          name: 'KODEX Website Assets & Digital Products Catalog',
          description: 'Curated list of premium digital assets, UI/UX tools, and engineering blueprints',
          itemListElement: DIGITAL_PRODUCTS.map((prod, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${siteUrl}/product/${prod.id}`,
            name: prod.name,
            description: prod.tagline
          }))
        }
      ]
    });

    // Remove any stale product-specific jsonld when on home
    const oldProductLd = document.getElementById('product-jsonld');
    if (oldProductLd) oldProductLd.remove();
    const oldBreadcrumbLd = document.getElementById('breadcrumb-jsonld');
    if (oldBreadcrumbLd) oldBreadcrumbLd.remove();

  }, [route]);

  return null;
};
