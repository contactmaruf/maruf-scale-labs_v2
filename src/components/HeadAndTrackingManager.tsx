import React, { useEffect } from 'react';
import { PageRoute } from '../types';
import { useSiteData } from '../context/SiteDataContext';
import { getServiceSlug } from '../utils/serviceSlug';

interface HeadAndTrackingManagerProps {
  currentPage: PageRoute;
  activeBlogSlug: string | null;
  activeServiceSlug: string | null;
  activeCustomSlug: string | null;
}

const MANAGED_ATTR = 'data-msl-managed';
const TRACKING_ATTR = 'data-msl-tracking';

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attrName}="${key}"]`;
  let tag = document.head.querySelector(selector) as HTMLMetaElement | null;

  if (!content) {
    if (tag && tag.getAttribute(MANAGED_ATTR) === 'true') {
      tag.remove();
    }
    return;
  }

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    tag.setAttribute(MANAGED_ATTR, 'true');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let link = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!href) {
    if (link && link.getAttribute(MANAGED_ATTR) === 'true') {
      link.remove();
    }
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    link.setAttribute(MANAGED_ATTR, 'true');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function clearTrackingNodes() {
  document.querySelectorAll(`[${TRACKING_ATTR}="true"]`).forEach((node) => node.remove());
}

function appendParsedMarkup(htmlMarkup: string, target: HTMLElement) {
  if (!htmlMarkup.trim()) return;
  const tpl = document.createElement('template');
  tpl.innerHTML = htmlMarkup;

  Array.from(tpl.content.childNodes).forEach((node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    if (el.tagName === 'SCRIPT') {
      const script = document.createElement('script');
      script.setAttribute(TRACKING_ATTR, 'true');
      Array.from(el.attributes).forEach((attr) => {
        script.setAttribute(attr.name, attr.value);
      });
      if (el.textContent) {
        script.text = el.textContent;
      }
      target.appendChild(script);
    } else {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.setAttribute(TRACKING_ATTR, 'true');
      target.appendChild(clone);
    }
  });
}

export const HeadAndTrackingManager: React.FC<HeadAndTrackingManagerProps> = ({
  currentPage,
  activeBlogSlug,
  activeServiceSlug,
  activeCustomSlug,
}) => {
  const { profile, skills, customPages, seo, tracking } = useSiteData();
  const isAdmin = currentPage === 'admin';

  // 1. Sync dynamic SEO tags in <head>
  useEffect(() => {
    if (isAdmin) {
      document.title = `Admin Console — ${profile.brandName}`;
      upsertMeta('name', 'robots', 'noindex, nofollow');
      return;
    }

    // BlogPage handles individual blog article title/description when a slug is open
    if (currentPage === 'blog' && activeBlogSlug) {
      return;
    }

    const activeService =
      currentPage === 'services' && activeServiceSlug
        ? skills.find((s) => getServiceSlug(s) === activeServiceSlug || s.id === activeServiceSlug)
        : undefined;

    const activeCustomPage =
      currentPage === 'custom' && activeCustomSlug
        ? customPages.find((p) => p.slug === activeCustomSlug)
        : undefined;

    const routePrefixes: Record<Exclude<PageRoute, 'admin'>, string> = {
      home: seo.metaTitle || `${profile.brandName} — ${profile.headline}`,
      about: `About — ${profile.brandName}`,
      services: activeService
        ? `${activeService.title} — Services — ${profile.brandName}`
        : `Services — ${profile.brandName}`,
      portfolio: `Portfolio — ${profile.brandName}`,
      blog: `Blog & Guides — ${profile.brandName}`,
      contact: `Contact — ${profile.brandName}`,
      'privacy-policy': `Privacy Policy — ${profile.brandName}`,
      'terms-of-service': `Terms of Service — ${profile.brandName}`,
      'refund-policy': `Refund Policy — ${profile.brandName}`,
      custom: activeCustomPage
        ? activeCustomPage.metaTitle || `${activeCustomPage.title} — ${profile.brandName}`
        : profile.brandName,
    };

    const routeDescriptions: Partial<Record<PageRoute, string>> = {
      'privacy-policy': `Privacy Policy for ${profile.brandName}: how we collect, protect, and manage inquiry and client confidentiality data.`,
      'terms-of-service': `Terms of Service for ${profile.brandName}: scope of work, intellectual property, payment terms, and engagement guidelines.`,
      'refund-policy': `Refund Policy for ${profile.brandName}: onboarding deposits, milestone refunds, monthly retainers, and processing timelines.`,
    };

    document.title = currentPage === 'home' ? routePrefixes.home : routePrefixes[currentPage];
    upsertMeta(
      'name',
      'description',
      activeService?.shortDesc ||
        activeCustomPage?.metaDescription ||
        routeDescriptions[currentPage] ||
        seo.metaDescription
    );
    upsertMeta('name', 'keywords', seo.focusKeywords.join(', '));

    const robotsDirective = `${seo.robotsIndex ? 'index' : 'noindex'}, ${
      seo.robotsFollow ? 'follow' : 'nofollow'
    }`;
    upsertMeta('name', 'robots', robotsDirective);

    upsertMeta('property', 'og:title', activeService ? `${activeService.title} — ${profile.brandName}` : seo.ogTitle || seo.metaTitle || profile.brandName);
    upsertMeta('property', 'og:description', activeService?.shortDesc || seo.ogDescription || seo.metaDescription);
    upsertMeta('property', 'og:image', seo.ogImage || '');
    upsertMeta('name', 'twitter:title', activeService ? `${activeService.title} — ${profile.brandName}` : seo.ogTitle || seo.metaTitle || profile.brandName);
    upsertMeta('name', 'twitter:description', activeService?.shortDesc || seo.ogDescription || seo.metaDescription);
    if (seo.ogImage) {
      upsertMeta('name', 'twitter:image', seo.ogImage);
    }

    const baseCanonical = seo.canonicalUrl ? seo.canonicalUrl.replace(/\/+$/, '') : '';
    const fullCanonical = baseCanonical
      ? currentPage === 'home'
        ? baseCanonical
        : currentPage === 'services' && activeService
        ? `${baseCanonical}/services/${getServiceSlug(activeService)}`
        : currentPage === 'custom' && activeCustomSlug
        ? `${baseCanonical}/${activeCustomSlug}`
        : `${baseCanonical}/${currentPage}`
      : '';
    upsertLink('canonical', fullCanonical);

    upsertMeta('name', 'google-site-verification', tracking.gscVerification);
    upsertMeta('name', 'msvalidate.01', tracking.bingVerification);
  }, [currentPage, activeBlogSlug, activeServiceSlug, activeCustomSlug, skills, customPages, isAdmin, profile.brandName, profile.headline, seo, tracking.gscVerification, tracking.bingVerification]);

  // 2. Inject Third-Party Tracking & Analytics Scripts ONLY on Public Website (Never on /admin)
  useEffect(() => {
    clearTrackingNodes();
    if (isAdmin) return;

    // Google Tag Manager
    if (tracking.gtmEnabled && /^GTM-[A-Z0-9]{4,14}$/i.test(tracking.gtmId.trim())) {
      const gtmId = tracking.gtmId.trim().toUpperCase();
      const headScript = document.createElement('script');
      headScript.setAttribute(TRACKING_ATTR, 'true');
      headScript.text = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`;
      document.head.appendChild(headScript);
    }

    // Google Analytics 4
    if (tracking.ga4Enabled && /^G-[A-Z0-9]{4,16}$/i.test(tracking.ga4Id.trim())) {
      const ga4Id = tracking.ga4Id.trim().toUpperCase();
      const gaSrc = document.createElement('script');
      gaSrc.setAttribute(TRACKING_ATTR, 'true');
      gaSrc.async = true;
      gaSrc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      document.head.appendChild(gaSrc);

      const gaCfg = document.createElement('script');
      gaCfg.setAttribute(TRACKING_ATTR, 'true');
      gaCfg.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`;
      document.head.appendChild(gaCfg);
    }

    // Meta / Facebook Pixel
    if (tracking.metaPixelEnabled && /^\d{6,20}$/.test(tracking.metaPixelId.trim())) {
      const pixelId = tracking.metaPixelId.trim();
      const fbScript = document.createElement('script');
      fbScript.setAttribute(TRACKING_ATTR, 'true');
      fbScript.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`;
      document.head.appendChild(fbScript);
    }

    // Custom <head> Scripts
    if (tracking.customHeadEnabled && tracking.customHeadScripts.trim()) {
      appendParsedMarkup(tracking.customHeadScripts, document.head);
    }

    // Custom <body> Scripts
    if (tracking.customBodyEnabled && tracking.customBodyScripts.trim()) {
      appendParsedMarkup(tracking.customBodyScripts, document.body);
    }

    return () => {
      clearTrackingNodes();
    };
  }, [isAdmin, tracking]);

  return null;
};
