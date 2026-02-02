import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { blogPosts } from "@/data/blogPosts";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import SEOHead from "@/components/SEOHead";
import { useEffect } from "react";

const Blog = () => {
  const { settings } = useSiteSettings();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Add structured data for Blog listing page
  useEffect(() => {
    const blogSchema = {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": `${settings.app_name} Blog`,
      "description": `Tips, tutorials, and insights to help you create better presentations with AI from ${settings.app_name}.`,
      "url": window.location.href,
      "publisher": {
        "@type": "Organization",
        "name": settings.app_name,
        "logo": {
          "@type": "ImageObject",
          "url": `${window.location.origin}/favicon.ico`
        }
      },
      "blogPost": blogPosts.map(post => ({
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.excerpt,
        "author": {
          "@type": "Person",
          "name": post.author
        },
        "datePublished": post.date,
        "url": `${window.location.origin}/blog/${post.slug}`
      }))
    };

    // Add canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', window.location.href);

    // Add JSON-LD schema
    let schemaScript = document.querySelector('script[data-schema="blog-listing"]');
    if (schemaScript) {
      schemaScript.remove();
    }
    schemaScript = document.createElement('script');
    schemaScript.setAttribute('type', 'application/ld+json');
    schemaScript.setAttribute('data-schema', 'blog-listing');
    schemaScript.textContent = JSON.stringify(blogSchema);
    document.head.appendChild(schemaScript);

    return () => {
      const existingSchema = document.querySelector('script[data-schema="blog-listing"]');
      if (existingSchema) {
        existingSchema.remove();
      }
    };
  }, [settings.app_name]);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={`${settings.app_name} Blog - AI Presentation Tips & Tutorials`}
        description={`Discover tips, tutorials, and insights to create stunning AI-powered presentations with ${settings.app_name}. Learn best practices and master presentation creation.`}
      />
      <Navbar />
      
      {/* Hero */}
      <header className="pt-32 pb-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">
            {settings.app_name} <span className="gradient-text">Blog</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tips, tutorials, and insights to help you create better presentations with AI.
          </p>
        </div>
      </header>

      <main>
        {/* Featured Post */}
        <section className="py-8 px-4" aria-label="Featured article">
          <div className="container mx-auto max-w-5xl">
            <Link to={`/blog/${blogPosts[0].slug}`} className="block group">
              <article className="glass rounded-2xl border border-border/30 overflow-hidden">
                <div 
                  className="aspect-[21/9] bg-gradient-to-br from-cyan-400/20 via-violet-400/20 to-primary/20 flex items-center justify-center"
                  role="img"
                  aria-label={`Featured article cover for ${blogPosts[0].title}`}
                >
                  <span className="font-display text-4xl font-bold gradient-text">Featured Article</span>
                </div>
                <div className="p-6 md:p-8">
                  <Badge variant="secondary" className="mb-3">{blogPosts[0].category}</Badge>
                  <h2 className="font-display text-2xl md:text-3xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {blogPosts[0].title}
                  </h2>
                  <p className="text-muted-foreground mb-4">{blogPosts[0].excerpt}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <time dateTime={blogPosts[0].date} className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" aria-hidden="true" />
                      {formatDate(blogPosts[0].date)}
                    </time>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      <span aria-label={`Reading time: ${blogPosts[0].readTime}`}>{blogPosts[0].readTime}</span>
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          </div>
        </section>

        {/* All Posts */}
        <section className="py-16 px-4" aria-label="All articles">
          <div className="container mx-auto max-w-5xl">
            <h2 className="font-display text-2xl font-bold mb-8">All Articles</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {blogPosts.slice(1).map((post) => (
                <Link key={post.slug} to={`/blog/${post.slug}`} className="group">
                  <article className="glass rounded-xl border border-border/30 overflow-hidden h-full hover:border-primary/30 transition-colors">
                    <div 
                      className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center"
                      role="img"
                      aria-label={`Cover image for ${post.title}`}
                    >
                      <span className="font-display text-lg font-semibold text-muted-foreground">{post.category}</span>
                    </div>
                    <div className="p-5">
                      <Badge variant="outline" className="mb-3 text-xs">{post.category}</Badge>
                      <h3 className="font-display text-lg font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{post.excerpt}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <time dateTime={post.date}>{formatDate(post.date)}</time>
                          <span aria-hidden="true">•</span>
                          <span aria-label={`Reading time: ${post.readTime}`}>{post.readTime}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" aria-hidden="true" />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="py-16 px-4 bg-muted/30" aria-label="Newsletter subscription">
          <div className="container mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold mb-4">
              Stay Updated
            </h2>
            <p className="text-muted-foreground mb-6">
              Get the latest tips and tutorials delivered to your inbox.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
                className="flex-1 px-4 py-2 rounded-lg bg-background border border-border/50 focus:border-primary focus:outline-none"
              />
              <Button variant="gradient" type="submit">Subscribe</Button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
