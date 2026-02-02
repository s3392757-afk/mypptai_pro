import { Link } from "react-router-dom";
import { Sparkles, Users, Target, Zap, Award, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import SEOHead from "@/components/SEOHead";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Skeleton } from "@/components/ui/skeleton";

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  Zap,
  Target,
  Users,
  Globe,
};

const About = () => {
  const { settings, loading } = useSiteSettings();

  const aboutContent = (settings as any).about_content || {
    story_title: "How It Started",
    story_paragraphs: [
      "In 2023, our founders were frustrated. As startup executives, they spent countless hours creating presentations instead of building their product.",
      'They asked a simple question: "Why can\'t AI just create these slides for us?" When they couldn\'t find a satisfactory solution, they built one.',
      `Today, ${settings.app_name} helps thousands of professionals create stunning presentations in seconds. What used to take hours now takes minutes.`,
    ],
    stats: [
      { value: "100K+", label: "Presentations Created" },
      { value: "50K+", label: "Happy Users" },
      { value: "99.9%", label: "Uptime" },
      { value: "4.9/5", label: "User Rating" },
    ],
    values: [
      {
        icon: "Zap",
        title: "Speed & Efficiency",
        description: "We believe your time is valuable. Our AI creates presentations in seconds, not hours.",
      },
      {
        icon: "Target",
        title: "Quality First",
        description: "Every slide we generate meets professional standards. No compromises on design or content.",
      },
      {
        icon: "Users",
        title: "User-Centric",
        description: "Built by presenters, for presenters. Every feature addresses real user needs.",
      },
      {
        icon: "Globe",
        title: "Accessibility",
        description: "Professional presentations should be accessible to everyone, regardless of design skills.",
      },
    ],
    team: [
      { name: "Alex Chen", role: "CEO & Co-founder" },
      { name: "Sarah Johnson", role: "CTO & Co-founder" },
      { name: "Mike Williams", role: "Head of AI" },
      { name: "Emily Brown", role: "Head of Design" },
    ],
  };

  const { story_title, story_paragraphs, stats, values, team } = aboutContent;

  // Dynamic base URL from settings
  const baseUrl = settings.site_url || window.location.origin;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "mainEntity": {
      "@type": "Organization",
      "name": settings.app_name,
      "description": `${settings.app_name} is an AI-powered presentation maker that helps professionals create stunning slides in seconds.`,
      "url": baseUrl,
      "foundingDate": "2023",
      "numberOfEmployees": "10-50"
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={`About ${settings.app_name} - AI Presentation Maker Company | Our Story`}
        description={`Learn about ${settings.app_name}, the AI-powered presentation maker. Our mission is to make professional presentations accessible to everyone. Alternative to SlidePlayer, SlideShare & Scribd.`}
        keywords="about pptai, ai presentation company, slideplayer alternative company, presentation ai team"
        structuredData={structuredData}
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-border/30 mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Our Story</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Making Presentations <span className="gradient-text">Effortless</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            We started {settings.app_name} with a simple mission: eliminate the frustration of creating presentations and let people focus on what matters—their ideas.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 border-y border-border/30">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="text-center">
                  <Skeleton className="h-10 w-20 mx-auto mb-2" />
                  <Skeleton className="h-4 w-24 mx-auto" />
                </div>
              ))
            ) : (
              stats.map((stat: { value: string; label: string }) => (
                <div key={stat.label} className="text-center">
                  <div className="font-display text-3xl md:text-4xl font-bold gradient-text mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold mb-6">
                {loading ? <Skeleton className="h-8 w-48" /> : story_title}
              </h2>
              <div className="space-y-4 text-muted-foreground">
                {loading ? (
                  Array(3).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))
                ) : (
                  story_paragraphs.map((para: string, i: number) => (
                    <p key={i}>{para}</p>
                  ))
                )}
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-violet-400/20 rounded-2xl blur-3xl" />
              <div className="relative glass rounded-2xl p-8 border border-border/30">
                <Award className="w-12 h-12 text-primary mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">Award-Winning AI</h3>
                <p className="text-muted-foreground text-sm">
                  Recognized as one of the top AI productivity tools of 2024 by leading tech publications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">Our Values</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These principles guide everything we do at {settings.app_name}.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="glass rounded-xl p-6 border border-border/30">
                  <Skeleton className="w-12 h-12 rounded-lg mb-4" />
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))
            ) : (
              values.map((value: { icon: string; title: string; description: string }) => {
                const IconComponent = iconMap[value.icon] || Zap;
                return (
                  <div key={value.title} className="glass rounded-xl p-6 border border-border/30">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-display font-semibold mb-2">{value.title}</h3>
                    <p className="text-sm text-muted-foreground">{value.description}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">Meet the Team</h2>
            <p className="text-muted-foreground">
              The people behind {settings.app_name}'s magic.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="text-center">
                  <Skeleton className="w-24 h-24 mx-auto rounded-full mb-4" />
                  <Skeleton className="h-5 w-24 mx-auto mb-1" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </div>
              ))
            ) : (
              team.map((member: { name: string; role: string }) => (
                <div key={member.name} className="text-center">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-cyan-400 to-violet-400 p-0.5 mb-4">
                    <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                      <Users className="w-10 h-10 text-muted-foreground" />
                    </div>
                  </div>
                  <h3 className="font-display font-semibold">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.role}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold mb-4">
            Ready to Transform Your Presentations?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of professionals creating stunning presentations with AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth">
              <Button variant="gradient" size="lg">
                Get Started Free
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
