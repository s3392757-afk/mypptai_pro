import { useState, useEffect } from "react";
import AnnouncementBar from "@/components/landing/AnnouncementBar";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import Pricing from "@/components/landing/Pricing";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import SEOHead from "@/components/SEOHead";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Index = () => {
  const { settings, loading } = useSiteSettings();
  const [isAnnouncementVisible, setIsAnnouncementVisible] = useState(false);

  useEffect(() => {
    if (!loading && settings.announcement_enabled) {
      const dismissedKey = `announcement-dismissed-${settings.announcement_text}`;
      const wasDismissed = localStorage.getItem(dismissedKey) === 'true';
      setIsAnnouncementVisible(!wasDismissed);
    } else {
      setIsAnnouncementVisible(false);
    }
  }, [settings.announcement_enabled, settings.announcement_text, loading]);

  // Dynamic base URL from settings
  const baseUrl = settings.site_url || window.location.origin;

  // Homepage structured data
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${baseUrl}/#webapp`,
        "name": settings.app_name,
        "description": settings.meta_description,
        "url": baseUrl,
        "applicationCategory": "Presentation Software",
        "operatingSystem": "Web Browser",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "ratingCount": "2847",
          "bestRating": "5"
        }
      },
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        "name": settings.app_name,
        "url": baseUrl,
        "logo": `${baseUrl}/favicon.svg`,
        "sameAs": [
          settings.social_links?.twitter || "",
          settings.social_links?.linkedin || "",
          settings.social_links?.github || ""
        ].filter(Boolean),
        "contactPoint": {
          "@type": "ContactPoint",
          "email": settings.support_email,
          "contactType": "customer service"
        }
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        "url": baseUrl,
        "name": settings.app_name,
        "publisher": {
          "@id": `${baseUrl}/#organization`
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${baseUrl}/blog?search={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "SoftwareApplication",
        "name": `${settings.app_name} - AI Presentation Maker`,
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "offers": {
          "@type": "AggregateOffer",
          "lowPrice": "0",
          "highPrice": "49",
          "priceCurrency": "USD",
          "offerCount": "3"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "reviewCount": "2847"
        }
      }
    ]
  };

  return (
    <main className="min-h-screen bg-background">
      <SEOHead 
        title={`${settings.app_name} - AI Presentation Maker | Create Stunning Slides with AI | Free PPT Generator`}
        description={`${settings.meta_description} Best alternative to SlidePlayer, SlideShare & Scribd. Create professional AI presentations, slides & PowerPoint decks in seconds.`}
        keywords="ai presentation maker, pptai, slideplayer alternative, slideshare alternative, scribd presentation, free ai slides"
        structuredData={structuredData}
      />
      <AnnouncementBar />
      <Navbar isAnnouncementVisible={isAnnouncementVisible} />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
};

export default Index;
