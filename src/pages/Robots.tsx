import { useEffect, useState } from 'react';
import { getSiteSettings } from '@/hooks/useSiteSettings';

const Robots = () => {
  const [siteUrl, setSiteUrl] = useState('');

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getSiteSettings();
      const baseUrl = (settings.site_url && settings.site_url.trim() !== '')
        ? settings.site_url
        : window.location.origin;
      setSiteUrl(baseUrl);
    };
    loadSettings();
  }, []);

  useEffect(() => {
    if (!siteUrl) return;

    const robotsTxt = `# Robots.txt
# AI Presentation Maker

User-agent: Googlebot
Allow: /
Crawl-delay: 1

User-agent: Bingbot
Allow: /
Crawl-delay: 1

User-agent: Twitterbot
Allow: /

User-agent: facebookexternalhit
Allow: /

User-agent: LinkedInBot
Allow: /

User-agent: *
Allow: /

# Private/authenticated pages
Disallow: /dashboard
Disallow: /create
Disallow: /templates
Disallow: /outline
Disallow: /generating
Disallow: /editor
Disallow: /settings
Disallow: /admin
Disallow: /admin-setup

# Sitemap
Sitemap: ${siteUrl}/sitemap.xml`;

    // Display as plain text
    document.body.innerHTML = `<pre style="word-wrap: break-word; white-space: pre-wrap;">${robotsTxt}</pre>`;
    document.title = 'robots.txt';
  }, [siteUrl]);

  return null;
};

export default Robots;
