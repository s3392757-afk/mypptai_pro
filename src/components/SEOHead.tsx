import { useEffect } from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

interface SEOHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
  keywords?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  type?: 'website' | 'article';
  publishedTime?: string;
  author?: string;
  structuredData?: object;
}

const SEOHead = ({ 
  title, 
  description, 
  ogImage, 
  keywords,
  canonicalUrl,
  noIndex = false,
  type = 'website',
  publishedTime,
  author,
  structuredData,
}: SEOHeadProps) => {
  const { settings } = useSiteSettings();

  useEffect(() => {
    // Update document title
    const pageTitle = title || settings.meta_title || `${settings.app_name} - ${settings.tagline}`;
    document.title = pageTitle;

    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    const descContent = description || settings.meta_description;
    if (metaDescription) {
      metaDescription.setAttribute('content', descContent);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = descContent;
      document.head.appendChild(meta);
    }

    // Update keywords meta tag - use settings.seo_keywords if available
    const defaultKeywords = settings.seo_keywords || 'pptai, ai presentation maker, ai slide generator, slideplayer alternative, slideshare alternative, scribd presentation, ai ppt maker, presentation ai, free ai presentation, ai slideshow maker, powerpoint ai, ai deck generator';
    const keywordsContent = keywords ? `${keywords}, ${defaultKeywords}` : defaultKeywords;
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', keywordsContent);
    } else {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      metaKeywords.setAttribute('content', keywordsContent);
      document.head.appendChild(metaKeywords);
    }

    // Update robots meta tag
    let metaRobots = document.querySelector('meta[name="robots"]');
    const robotsContent = noIndex ? 'noindex, nofollow' : 'index, follow';
    if (metaRobots) {
      metaRobots.setAttribute('content', robotsContent);
    } else {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      metaRobots.setAttribute('content', robotsContent);
      document.head.appendChild(metaRobots);
    }

    // Update canonical URL - use site_url from settings if available (handle empty strings)
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    const baseUrl = (settings.site_url && settings.site_url.trim() !== '') 
      ? settings.site_url 
      : window.location.origin;
    const pathname = window.location.pathname;
    const canonical = canonicalUrl || `${baseUrl}${pathname}`.split('?')[0];
    if (canonicalLink) {
      canonicalLink.href = canonical;
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonical;
      document.head.appendChild(canonicalLink);
    }

    // Update author meta tag
    if (author) {
      let metaAuthor = document.querySelector('meta[name="author"]');
      if (metaAuthor) {
        metaAuthor.setAttribute('content', author);
      } else {
        metaAuthor = document.createElement('meta');
        metaAuthor.setAttribute('name', 'author');
        metaAuthor.setAttribute('content', author);
        document.head.appendChild(metaAuthor);
      }
    }

    // Update favicon dynamically if custom favicon is set
    if (settings.favicon_url) {
      // Remove existing favicons
      const existingFavicons = document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]');
      existingFavicons.forEach(el => el.remove());

      // Add new favicon
      const favicon = document.createElement('link');
      favicon.rel = 'icon';
      favicon.href = settings.favicon_url;
      
      // Determine type based on URL extension
      if (settings.favicon_url.endsWith('.svg')) {
        favicon.type = 'image/svg+xml';
      } else if (settings.favicon_url.endsWith('.png')) {
        favicon.type = 'image/png';
      } else if (settings.favicon_url.endsWith('.ico')) {
        favicon.type = 'image/x-icon';
      }
      
      document.head.appendChild(favicon);

      // Also add apple-touch-icon if it's a PNG
      if (settings.favicon_url.endsWith('.png')) {
        const appleTouchIcon = document.createElement('link');
        appleTouchIcon.rel = 'apple-touch-icon';
        appleTouchIcon.href = settings.favicon_url;
        document.head.appendChild(appleTouchIcon);
      }
    }

    // Update OG tags
    const ogTags: Record<string, string> = {
      'og:title': pageTitle,
      'og:description': descContent,
      'og:image': ogImage || settings.og_image || '',
      'og:type': type,
      'og:url': canonical,
      'og:site_name': settings.app_name,
      'og:locale': 'en_US',
      'twitter:card': 'summary_large_image',
      'twitter:title': pageTitle,
      'twitter:description': descContent,
      'twitter:image': ogImage || settings.og_image || '',
      'twitter:url': canonical,
    };

    if (settings.twitter_handle) {
      ogTags['twitter:site'] = settings.twitter_handle;
      ogTags['twitter:creator'] = settings.twitter_handle;
    }

    if (publishedTime && type === 'article') {
      ogTags['article:published_time'] = publishedTime;
      if (author) {
        ogTags['article:author'] = author;
      }
    }

    Object.entries(ogTags).forEach(([property, content]) => {
      if (!content) return;
      
      let meta = document.querySelector(`meta[property="${property}"]`) || 
                 document.querySelector(`meta[name="${property}"]`);
      
      if (meta) {
        meta.setAttribute('content', content);
      } else {
        meta = document.createElement('meta');
        if (property.startsWith('og:') || property.startsWith('article:')) {
          meta.setAttribute('property', property);
        } else {
          meta.setAttribute('name', property);
        }
        meta.setAttribute('content', content);
        document.head.appendChild(meta);
      }
    });

    // Add structured data (JSON-LD)
    if (structuredData) {
      // Remove existing structured data for this page
      const existingScript = document.querySelector('script[data-seo-head="true"]');
      if (existingScript) {
        existingScript.remove();
      }

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-head', 'true');
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    // Add Google Analytics if configured
    if (settings.analytics_id && !document.querySelector(`script[src*="googletagmanager"]`)) {
      const script1 = document.createElement('script');
      script1.async = true;
      script1.src = `https://www.googletagmanager.com/gtag/js?id=${settings.analytics_id}`;
      document.head.appendChild(script1);

      const script2 = document.createElement('script');
      script2.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${settings.analytics_id}');
      `;
      document.head.appendChild(script2);
    }

    // Cleanup function
    return () => {
      const seoScript = document.querySelector('script[data-seo-head="true"]');
      if (seoScript) {
        seoScript.remove();
      }
    };
  }, [settings, title, description, ogImage, keywords, canonicalUrl, noIndex, type, publishedTime, author, structuredData]);

  return null;
};

export default SEOHead;
