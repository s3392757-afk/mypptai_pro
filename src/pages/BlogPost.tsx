import { useParams, Link, Navigate } from "react-router-dom";
import { Calendar, Clock, ArrowLeft, ArrowRight, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { getBlogPostBySlug, getRelatedPosts } from "@/data/blogPosts";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import SEOHead from "@/components/SEOHead";
import { useEffect } from "react";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useSiteSettings();
  const post = slug ? getBlogPostBySlug(slug) : undefined;
  const relatedPosts = slug ? getRelatedPosts(slug, 3) : [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Add structured data for individual blog post
  useEffect(() => {
    if (!post) return;

    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "author": {
        "@type": "Person",
        "name": post.author
      },
      "datePublished": post.date,
      "dateModified": post.date,
      "publisher": {
        "@type": "Organization",
        "name": settings.app_name,
        "logo": {
          "@type": "ImageObject",
          "url": `${window.location.origin}/favicon.ico`
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": window.location.href
      },
      "articleSection": post.category,
      "wordCount": post.content.split(/\s+/).length,
      "url": window.location.href
    };

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": window.location.origin
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Blog",
          "item": `${window.location.origin}/blog`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": post.title,
          "item": window.location.href
        }
      ]
    };

    // Add canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', window.location.href);

    // Add JSON-LD schema for article
    let articleSchemaScript = document.querySelector('script[data-schema="blog-article"]');
    if (articleSchemaScript) {
      articleSchemaScript.remove();
    }
    articleSchemaScript = document.createElement('script');
    articleSchemaScript.setAttribute('type', 'application/ld+json');
    articleSchemaScript.setAttribute('data-schema', 'blog-article');
    articleSchemaScript.textContent = JSON.stringify(articleSchema);
    document.head.appendChild(articleSchemaScript);

    // Add JSON-LD schema for breadcrumbs
    let breadcrumbSchemaScript = document.querySelector('script[data-schema="blog-breadcrumb"]');
    if (breadcrumbSchemaScript) {
      breadcrumbSchemaScript.remove();
    }
    breadcrumbSchemaScript = document.createElement('script');
    breadcrumbSchemaScript.setAttribute('type', 'application/ld+json');
    breadcrumbSchemaScript.setAttribute('data-schema', 'blog-breadcrumb');
    breadcrumbSchemaScript.textContent = JSON.stringify(breadcrumbSchema);
    document.head.appendChild(breadcrumbSchemaScript);

    return () => {
      const existingArticleSchema = document.querySelector('script[data-schema="blog-article"]');
      const existingBreadcrumbSchema = document.querySelector('script[data-schema="blog-breadcrumb"]');
      if (existingArticleSchema) existingArticleSchema.remove();
      if (existingBreadcrumbSchema) existingBreadcrumbSchema.remove();
    };
  }, [post, settings.app_name]);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={`${post.title} | ${settings.app_name} Blog`}
        description={post.excerpt}
      />
      <Navbar />
      
      {/* Breadcrumb Navigation */}
      <nav className="pt-24 px-4" aria-label="Breadcrumb">
        <div className="container mx-auto max-w-3xl">
          <ol className="flex items-center gap-2 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/blog" className="hover:text-foreground transition-colors">Blog</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium truncate max-w-[200px]" aria-current="page">
              {post.title}
            </li>
          </ol>
        </div>
      </nav>

      {/* Article Header */}
      <header className="pt-8 pb-8 px-4">
        <div className="container mx-auto max-w-3xl">
          <Link 
            to="/blog" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
            aria-label="Back to blog listing"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Blog
          </Link>
          
          <Badge variant="secondary" className="mb-4">{post.category}</Badge>
          
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" aria-hidden="true" />
              <span itemProp="author">{post.author}</span>
            </span>
            <time dateTime={post.date} className="flex items-center gap-2">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              {formatDate(post.date)}
            </time>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span aria-label={`Estimated reading time: ${post.readTime}`}>{post.readTime}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      <figure className="px-4 mb-12">
        <div className="container mx-auto max-w-4xl">
          <div 
            className="aspect-video rounded-2xl bg-gradient-to-br from-cyan-400/20 via-violet-400/20 to-primary/20 flex items-center justify-center border border-border/30"
            role="img"
            aria-label={`Featured image for article: ${post.title}`}
          >
            <span className="font-display text-2xl font-bold gradient-text">{post.category}</span>
          </div>
        </div>
      </figure>

      {/* Article Content */}
      <article className="px-4 pb-16" itemScope itemType="https://schema.org/BlogPosting">
        <meta itemProp="headline" content={post.title} />
        <meta itemProp="description" content={post.excerpt} />
        <meta itemProp="datePublished" content={post.date} />
        <meta itemProp="author" content={post.author} />
        
        <div className="container mx-auto max-w-3xl">
          <div className="prose prose-invert prose-lg max-w-none" itemProp="articleBody">
            {post.content.split('\n').map((paragraph, index) => {
              if (paragraph.startsWith('## ')) {
                return (
                  <h2 key={index} className="font-display text-2xl font-bold mt-10 mb-4">
                    {paragraph.replace('## ', '')}
                  </h2>
                );
              }
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={index} className="font-display text-xl font-semibold mt-8 mb-3">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              if (paragraph.startsWith('#### ')) {
                return (
                  <h4 key={index} className="font-display text-lg font-semibold mt-6 mb-2">
                    {paragraph.replace('#### ', '')}
                  </h4>
                );
              }
              if (paragraph.startsWith('![')) {
                const altMatch = paragraph.match(/!\[(.*?)\]/);
                const altText = altMatch ? altMatch[1] : 'Article image';
                return (
                  <figure key={index} className="my-8">
                    <div 
                      className="rounded-xl bg-muted/50 border border-border/30 aspect-video flex items-center justify-center"
                      role="img"
                      aria-label={altText}
                    >
                      <span className="text-muted-foreground text-sm">{altText}</span>
                    </div>
                  </figure>
                );
              }
              if (paragraph.startsWith('> ')) {
                return (
                  <blockquote key={index} className="border-l-4 border-primary pl-4 italic text-muted-foreground my-6">
                    {paragraph.replace('> ', '')}
                  </blockquote>
                );
              }
              if (paragraph.startsWith('| ')) {
                return null; // Skip table rows for now
              }
              if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
                return (
                  <li key={index} className="text-muted-foreground ml-4">
                    {paragraph.replace(/^[-*] /, '')}
                  </li>
                );
              }
              if (paragraph.match(/^\d+\. /)) {
                return (
                  <li key={index} className="text-muted-foreground ml-4 list-decimal">
                    {paragraph.replace(/^\d+\. /, '')}
                  </li>
                );
              }
              if (paragraph.trim() === '') {
                return null;
              }
              return (
                <p key={index} className="text-muted-foreground leading-relaxed mb-4">
                  {paragraph}
                </p>
              );
            })}
          </div>
        </div>
      </article>

      {/* CTA */}
      <section className="py-16 px-4 bg-muted/30 border-y border-border/30" aria-label="Call to action">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold mb-4">
            Ready to Create Amazing Presentations?
          </h2>
          <p className="text-muted-foreground mb-6">
            Try {settings.app_name} free and experience the future of presentation creation.
          </p>
          <Link to="/auth">
            <Button variant="gradient" size="lg">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Related Posts */}
      <aside className="py-16 px-4" aria-label="Related articles">
        <div className="container mx-auto max-w-5xl">
          <h2 className="font-display text-2xl font-bold mb-8">Related Articles</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {relatedPosts.map((relatedPost) => (
              <Link key={relatedPost.slug} to={`/blog/${relatedPost.slug}`} className="group">
                <article className="glass rounded-xl border border-border/30 overflow-hidden h-full hover:border-primary/30 transition-colors">
                  <div 
                    className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center"
                    role="img"
                    aria-label={`Cover for ${relatedPost.title}`}
                  >
                    <span className="font-display text-sm font-semibold text-muted-foreground">{relatedPost.category}</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {relatedPost.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span aria-label={`Reading time: ${relatedPost.readTime}`}>{relatedPost.readTime}</span>
                      <ArrowRight className="w-4 h-4 group-hover:text-primary group-hover:translate-x-1 transition-all" aria-hidden="true" />
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </aside>

      <Footer />
    </div>
  );
};

export default BlogPost;
