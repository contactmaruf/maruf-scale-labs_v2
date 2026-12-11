import React, { useEffect } from 'react';
import { PageRoute } from '../types';
import { useSiteData } from '../context/SiteDataContext';
import { getProjectSlug, getServiceSlug } from '../utils/serviceSlug';

import {
  extractGa4Id,
  extractGtmId,
  extractMetaPixelId,
  extractMetaVerificationToken,
} from '../utils/trackingParsers';

interface HeadAndTrackingManagerProps {
  currentPage: PageRoute;
  activeAboutSlug?: string | null;
  activeBlogSlug: string | null;
  activeServiceSlug: string | null;
  activeProjectSlug: string | null;
  activeCustomSlug: string | null;
}

const MANAGED_ATTR = 'data-msl-managed';
const TRACKING_ATTR = 'data-msl-tracking';
const PERSON_SCHEMA_ATTR = 'data-msl-person-schema';

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attrName}="${key}"]`;
  const existingTags = Array.from(document.head.querySelectorAll(selector)) as HTMLMetaElement[];
  let tag = existingTags[0] || null;

  // Deduplicate if multiple matching meta tags exist
  for (let i = 1; i < existingTags.length; i++) {
    existingTags[i].remove();
  }

  if (!content) {
    if (tag && (tag.getAttribute(MANAGED_ATTR) === 'true' || tag.getAttribute('data-msl-ssr') === 'true')) {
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

function isSafeExternalAttrUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  if (/^(javascript|vbscript|data:text\/html):/i.test(val)) {
    return false;
  }
  if (val.startsWith('/') || val.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function hasScriptWithSrc(src: string): boolean {
  const normalized = src.trim();
  if (!normalized) return false;
  return Array.from(document.querySelectorAll('script[src]')).some(
    (el) => (el.getAttribute('src') || '').trim() === normalized
  );
}

function createLiveNodeFromParsed(sourceNode: Node, markTopLevel = false): Node | null {
  if (sourceNode.nodeType === Node.COMMENT_NODE) {
    return null;
  }
  if (sourceNode.nodeType === Node.TEXT_NODE) {
    return sourceNode.textContent?.trim() ? document.createTextNode(sourceNode.textContent) : null;
  }
  if (sourceNode.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = sourceNode as HTMLElement;
  const tagName = el.tagName.toUpperCase();

  if (tagName === 'SCRIPT') {
    const srcAttr = el.getAttribute('src');
    if (srcAttr !== null) {
      if (!isSafeExternalAttrUrl(srcAttr) || hasScriptWithSrc(srcAttr)) {
        return null;
      }
    }

    const script = document.createElement('script');
    if (markTopLevel) {
      script.setAttribute(TRACKING_ATTR, 'true');
    }

    Array.from(el.attributes).forEach((attr) => {
      if ((attr.name === 'src' || attr.name === 'href') && !isSafeExternalAttrUrl(attr.value)) {
        return;
      }
      script.setAttribute(attr.name, attr.value);
    });

    if (srcAttr !== null) {
      script.async = el.hasAttribute('async');
    }
    if (el.textContent) {
      script.text = el.textContent;
    }
    return script;
  }

  const clone = document.createElement(el.tagName.toLowerCase());
  if (markTopLevel) {
    clone.setAttribute(TRACKING_ATTR, 'true');
  }

  Array.from(el.attributes).forEach((attr) => {
    if ((attr.name === 'href' || attr.name === 'src') && !isSafeExternalAttrUrl(attr.value)) {
      return;
    }
    if (/^on[a-z]+$/i.test(attr.name)) {
      return;
    }
    clone.setAttribute(attr.name, attr.value);
  });

  // For <noscript> / <template> / standard wrappers, preserve children (and revive nested <script> tags)
  if (tagName === 'NOSCRIPT') {
    clone.innerHTML = el.innerHTML;
    return clone;
  }

  Array.from(el.childNodes).forEach((child) => {
    const built = createLiveNodeFromParsed(child, false);
    if (built) {
      clone.appendChild(built);
    }
  });

  return clone;
}

function appendParsedMarkup(htmlMarkup: string, target: HTMLElement) {
  if (!htmlMarkup.trim()) return;
  const tpl = document.createElement('template');
  tpl.innerHTML = htmlMarkup;

  Array.from(tpl.content.childNodes).forEach((node) => {
    const liveNode = createLiveNodeFromParsed(node, true);
    if (liveNode) {
      target.appendChild(liveNode);
    }
  });
}

export const HeadAndTrackingManager: React.FC<HeadAndTrackingManagerProps> = ({
  currentPage,
  activeAboutSlug = null,
  activeBlogSlug,
  activeServiceSlug,
  activeProjectSlug,
  activeCustomSlug,
}) => {
  const { profile, skills, projects, blogs, customPages, pagesContent, seo, tracking } =
    useSiteData();
  const isAdmin = currentPage === 'admin';

  // 1. Sync dynamic SEO tags in <head> for EVERY public route and dynamic entity
  useEffect(() => {
    document
      .querySelectorAll(`script[${PERSON_SCHEMA_ATTR}="true"]`)
      .forEach((node) => node.remove());

    if (isAdmin) {
      document.title = `Admin Console — ${profile.brandName}`;
      upsertMeta('name', 'robots', 'noindex, nofollow');
      upsertLink('canonical', '');
      return;
    }

    const isFounderProfile =
      currentPage === 'about' && activeAboutSlug === 'firoj-mahmud-maruf';
    const founderProfile = pagesContent.about.founderProfile;
    const founderName = pagesContent.about.founderName?.trim() || 'Firoj Mahmud Maruf';

    const activeService =
      currentPage === 'services' && activeServiceSlug
        ? skills.find((s) => getServiceSlug(s) === activeServiceSlug || s.id === activeServiceSlug)
        : undefined;

    const activeProject =
      currentPage === 'portfolio' && activeProjectSlug
        ? projects.find(
            (p) => getProjectSlug(p) === activeProjectSlug || p.id === activeProjectSlug
          )
        : undefined;

    const activeBlog =
      currentPage === 'blog' && activeBlogSlug
        ? blogs.find((b) => b.slug === activeBlogSlug)
        : undefined;

    const activeCustomPage =
      currentPage === 'custom' && activeCustomSlug
        ? customPages.find((p) => p.slug === activeCustomSlug)
        : undefined;

    const founderRoleTitle = founderProfile?.roleTitle?.trim() || `Founder, ${profile.brandName}`;
    const founderSeoTitle =
      founderProfile?.seoTitle?.trim() || `${founderName} — ${founderRoleTitle}`;
    const founderSeoDesc =
      founderProfile?.seoDescription?.trim() ||
      `Meet ${founderName} (${founderProfile?.education || 'B.Sc. in EEE'}), ${founderRoleTitle}. Bridging AI automation, paid media analytics, brand design, programming, and industrial control systems.`;

    const routeTitles: Record<Exclude<PageRoute, 'admin'>, string> = {
      home: seo.metaTitle || `${profile.brandName} — ${profile.headline}`,
      about: isFounderProfile ? founderSeoTitle : `About — ${profile.brandName}`,
      services: activeService
        ? `${activeService.title} — Services — ${profile.brandName}`
        : `Services — ${profile.brandName}`,
      portfolio: activeProject
        ? `${activeProject.title} — Portfolio — ${profile.brandName}`
        : `Portfolio — ${profile.brandName}`,
      blog: activeBlog
        ? `${activeBlog.title} — ${profile.brandName} Blog`
        : `Blog & Guides — ${profile.brandName}`,
      contact: `Contact — ${profile.brandName}`,
      'privacy-policy': `Privacy Policy — ${profile.brandName}`,
      'terms-of-service': `Terms of Service — ${profile.brandName}`,
      'refund-policy': `Refund Policy — ${profile.brandName}`,
      custom: activeCustomPage
        ? activeCustomPage.metaTitle || `${activeCustomPage.title} — ${profile.brandName}`
        : profile.brandName,
    };

    const routeDescriptions: Partial<Record<PageRoute, string>> = {
      about: isFounderProfile
        ? founderSeoDesc.slice(0, 160)
        : pagesContent.about.bannerHeading
        ? `${pagesContent.about.bannerHeading} — ${profile.bio}`.slice(0, 160)
        : seo.metaDescription,
      services: pagesContent.services.bannerSubtitle || seo.metaDescription,
      portfolio: pagesContent.portfolio.bannerSubtitle || seo.metaDescription,
      blog: pagesContent.blog.bannerSubtitle || seo.metaDescription,
      contact: pagesContent.contact.bannerSubtitle || seo.metaDescription,
      'privacy-policy': `Privacy Policy for ${profile.brandName}: how we collect, protect, and manage inquiry and client confidentiality data.`,
      'terms-of-service': `Terms of Service for ${profile.brandName}: scope of work, intellectual property, payment terms, and engagement guidelines.`,
      'refund-policy': `Refund Policy for ${profile.brandName}: onboarding deposits, milestone refunds, monthly retainers, and processing timelines.`,
    };

    const resolvedTitle =
      currentPage === 'home' ? routeTitles.home : routeTitles[currentPage];
    const resolvedDescription =
      activeBlog?.metaDescription ||
      activeBlog?.excerpt ||
      activeProject?.shortDesc ||
      activeService?.shortDesc ||
      activeCustomPage?.metaDescription ||
      routeDescriptions[currentPage] ||
      seo.metaDescription;

    document.title = resolvedTitle;
    upsertMeta('name', 'description', resolvedDescription);
    upsertMeta(
      'name',
      'keywords',
      activeBlog?.keywords?.length
        ? activeBlog.keywords.join(', ')
        : seo.focusKeywords.join(', ')
    );

    const robotsDirective = `${seo.robotsIndex ? 'index' : 'noindex'}, ${
      seo.robotsFollow ? 'follow' : 'nofollow'
    }`;
    upsertMeta('name', 'robots', robotsDirective);

    const resolvedOgImage =
      (isFounderProfile
        ? pagesContent.about.founderImage?.trim() || profile.profileImage?.trim()
        : '') ||
      activeBlog?.image ||
      activeProject?.image ||
      seo.ogImage ||
      '';

    upsertMeta('property', 'og:type', isFounderProfile ? 'profile' : 'website');
    upsertMeta('property', 'og:title', resolvedTitle);
    upsertMeta('property', 'og:description', resolvedDescription);
    upsertMeta('property', 'og:image', resolvedOgImage);
    upsertMeta('name', 'twitter:title', resolvedTitle);
    upsertMeta('name', 'twitter:description', resolvedDescription);
    if (resolvedOgImage) {
      upsertMeta('name', 'twitter:image', resolvedOgImage);
    }

    const fallbackOrigin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const baseCanonical = (seo.canonicalUrl || fallbackOrigin).replace(/\/+$/, '');
    const canonicalPath =
      currentPage === 'home'
        ? ''
        : isFounderProfile
        ? '/about/firoj-mahmud-maruf'
        : currentPage === 'services' && activeService
        ? `/services/${getServiceSlug(activeService)}`
        : currentPage === 'portfolio' && activeProject
        ? `/portfolio/${getProjectSlug(activeProject)}`
        : currentPage === 'blog' && activeBlog
        ? `/blog/${activeBlog.slug}`
        : currentPage === 'custom' && activeCustomSlug
        ? `/${activeCustomSlug}`
        : `/${currentPage}`;
    const fullCanonical = baseCanonical ? `${baseCanonical}${canonicalPath}` : '';

    upsertLink('canonical', fullCanonical);
    upsertMeta('property', 'og:url', fullCanonical);

    if (isFounderProfile) {
      const sameAs = [
        profile.socialLinks.linkedin,
        founderProfile?.facebookUrl || profile.socialLinks.facebook,
        profile.socialLinks.github,
        profile.socialLinks.youtube,
        profile.socialLinks.twitter,
      ]
        .map((u) => (typeof u === 'string' ? u.trim() : ''))
        .filter((u) => /^https?:\/\//i.test(u));

      const knowsAbout = (founderProfile?.skillCategories || []).flatMap((cat) => [
        cat.title,
        ...cat.items,
      ]);

      const personSchema = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: founderName,
        jobTitle: founderRoleTitle,
        description: pagesContent.about.founderBio || resolvedDescription,
        url: fullCanonical || undefined,
        email: founderProfile?.email || profile.email,
        telephone: founderProfile?.phone || profile.phone,
        worksFor: {
          '@type': 'Organization',
          name: profile.brandName,
          url: baseCanonical || undefined,
        },
        alumniOf: founderProfile?.education
          ? {
              '@type': 'EducationalOrganization',
              name: founderProfile.education,
            }
          : undefined,
        homeLocation: {
          '@type': 'Place',
          name: founderProfile?.location || 'Rajshahi, Bangladesh',
        },
        sameAs: sameAs.length > 0 ? sameAs : undefined,
        knowsAbout: knowsAbout.length > 0 ? knowsAbout : undefined,
      };

      const schemaScript = document.createElement('script');
      schemaScript.type = 'application/ld+json';
      schemaScript.setAttribute(PERSON_SCHEMA_ATTR, 'true');
      schemaScript.textContent = JSON.stringify(personSchema);
      document.head.appendChild(schemaScript);
    }

    upsertMeta(
      'name',
      'google-site-verification',
      extractMetaVerificationToken(tracking.gscVerification)
    );
    upsertMeta(
      'name',
      'msvalidate.01',
      extractMetaVerificationToken(tracking.bingVerification)
    );

    return () => {
      document
        .querySelectorAll(`script[${PERSON_SCHEMA_ATTR}="true"]`)
        .forEach((node) => node.remove());
    };
  }, [
    currentPage,
    activeAboutSlug,
    activeBlogSlug,
    activeServiceSlug,
    activeProjectSlug,
    activeCustomSlug,
    skills,
    projects,
    blogs,
    customPages,
    pagesContent.about.bannerHeading,
    pagesContent.about.founderName,
    pagesContent.about.founderBio,
    pagesContent.about.founderImage,
    pagesContent.about.founderProfile,
    pagesContent.services.bannerSubtitle,
    pagesContent.portfolio.bannerSubtitle,
    pagesContent.blog.bannerSubtitle,
    pagesContent.contact.bannerSubtitle,
    isAdmin,
    profile.brandName,
    profile.headline,
    profile.bio,
    profile.profileImage,
    profile.email,
    profile.phone,
    profile.socialLinks,
    seo,
    tracking.gscVerification,
    tracking.bingVerification,
  ]);

  // 2. Inject Third-Party Tracking & Analytics Scripts ONLY on Public Website (Never on /admin)
  useEffect(() => {
    clearTrackingNodes();
    if (isAdmin) return;

    // Google Tag Manager (<head> script + <body> <noscript> iframe)
    const gtmId = tracking.gtmEnabled ? extractGtmId(tracking.gtmId) : '';
    if (gtmId) {
      const gtmSrcNeedle = `googletagmanager.com/gtm.js?id=${gtmId}`;
      const alreadyHasGtm = Array.from(document.scripts).some(
        (s) => s.src.includes(gtmSrcNeedle) || s.text.includes(gtmId)
      );
      if (!alreadyHasGtm) {
        const headScript = document.createElement('script');
        headScript.setAttribute(TRACKING_ATTR, 'true');
        headScript.text = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`;
        document.head.appendChild(headScript);

        const bodyNoScript = document.createElement('noscript');
        bodyNoScript.setAttribute(TRACKING_ATTR, 'true');
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`;
        iframe.height = '0';
        iframe.width = '0';
        iframe.style.display = 'none';
        iframe.style.visibility = 'hidden';
        bodyNoScript.appendChild(iframe);
        document.body.prepend(bodyNoScript);
      }
    }

    // Google Analytics 4 (deduplicated)
    const ga4Id = tracking.ga4Enabled ? extractGa4Id(tracking.ga4Id) : '';
    if (ga4Id) {
      const ga4Src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      const alreadyHasGa4 =
        hasScriptWithSrc(ga4Src) ||
        Array.from(document.scripts).some((s) => s.text.includes(`gtag('config','${ga4Id}')`) || s.text.includes(`gtag('config', '${ga4Id}')`));

      if (!alreadyHasGa4) {
        const gaSrc = document.createElement('script');
        gaSrc.setAttribute(TRACKING_ATTR, 'true');
        gaSrc.async = true;
        gaSrc.src = ga4Src;
        document.head.appendChild(gaSrc);

        const gaCfg = document.createElement('script');
        gaCfg.setAttribute(TRACKING_ATTR, 'true');
        gaCfg.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`;
        document.head.appendChild(gaCfg);
      }
    }

    // Meta / Facebook Pixel (<head> fbq + <body> <noscript> pixel)
    const pixelId = tracking.metaPixelEnabled ? extractMetaPixelId(tracking.metaPixelId) : '';
    if (pixelId) {
      const alreadyHasPixel = Array.from(document.scripts).some((s) =>
        s.text.includes(`fbq('init','${pixelId}')`) || s.text.includes(`fbq('init', '${pixelId}')`)
      );
      if (!alreadyHasPixel) {
        const fbScript = document.createElement('script');
        fbScript.setAttribute(TRACKING_ATTR, 'true');
        fbScript.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`;
        document.head.appendChild(fbScript);

        const fbNoScript = document.createElement('noscript');
        fbNoScript.setAttribute(TRACKING_ATTR, 'true');
        const img = document.createElement('img');
        img.height = 1;
        img.width = 1;
        img.style.display = 'none';
        img.alt = '';
        img.src = `https://www.facebook.com/tr?id=${encodeURIComponent(pixelId)}&ev=PageView&noscript=1`;
        fbNoScript.appendChild(img);
        document.body.appendChild(fbNoScript);
      }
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
