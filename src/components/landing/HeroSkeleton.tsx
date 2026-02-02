const HeroSkeleton = () => {
  return (
    <section className="relative min-h-[calc(100vh-80px)] sm:min-h-[calc(100vh-44px)] flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
      
      {/* Animated gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "0.5s" }} />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge skeleton */}
          <div className="flex justify-center mb-6">
            <div className="h-8 w-48 bg-muted/50 rounded-full animate-pulse" />
          </div>

          {/* Headline skeleton */}
          <div className="space-y-4 mb-8">
            <div className="h-12 sm:h-16 lg:h-20 bg-muted/40 rounded-lg animate-pulse mx-auto max-w-3xl" />
            <div className="h-12 sm:h-16 lg:h-20 bg-muted/30 rounded-lg animate-pulse mx-auto max-w-2xl" />
          </div>

          {/* Subheadline skeleton */}
          <div className="space-y-3 mb-10 max-w-2xl mx-auto">
            <div className="h-5 bg-muted/30 rounded animate-pulse" />
            <div className="h-5 bg-muted/25 rounded animate-pulse w-4/5 mx-auto" />
          </div>

          {/* CTA buttons skeleton */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <div className="h-14 w-56 bg-primary/30 rounded-full animate-pulse" />
            <div className="h-14 w-48 bg-muted/30 rounded-full animate-pulse" />
          </div>

          {/* Trust badges skeleton */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <div className="h-6 w-40 bg-muted/20 rounded animate-pulse" />
            <div className="h-6 w-48 bg-muted/20 rounded animate-pulse" />
          </div>

          {/* Social proof skeleton */}
          <div className="h-5 w-64 bg-muted/20 rounded animate-pulse mx-auto" />
        </div>
      </div>
    </section>
  );
};

export default HeroSkeleton;
