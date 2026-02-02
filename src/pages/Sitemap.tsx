import { useEffect, useState } from 'react';
import { getSiteSettings } from '@/hooks/useSiteSettings';

const Sitemap = () => {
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

    const today = new Date().toISOString().split('T')[0];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}/pricing</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${siteUrl}/about</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${siteUrl}/contact</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${siteUrl}/blog</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${siteUrl}/privacy</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${siteUrl}/terms</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>`;

    // Set content type and display raw XML
    document.body.innerHTML = `<pre style="word-wrap: break-word; white-space: pre-wrap;">${sitemap.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;
    document.title = 'Sitemap';
    
    // For proper XML response, we need to serve this differently
    // This is a workaround for SPA - ideally use an edge function
  }, [siteUrl]);

  return null;
};

export default Sitemap;
