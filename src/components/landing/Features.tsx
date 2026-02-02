import { 
  Sparkles, 
  Zap, 
  Palette, 
  FileImage, 
  Layout, 
  Download,
  Brain,
  Layers,
  LucideIcon
} from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const iconMap: Record<string, LucideIcon> = {
  Brain,
  Sparkles,
  FileImage,
  Layout,
  Zap,
  Layers,
  Palette,
  Download,
};

const defaultFeatures = [
  {
    icon: "Brain",
    title: "AI-Powered Content",
    description: "Our advanced AI understands your topic and generates compelling, well-structured content automatically.",
  },
  {
    icon: "Sparkles",
    title: "Smart Design",
    description: "Beautiful templates that adapt to your content. Every slide looks professionally designed.",
  },
  {
    icon: "FileImage",
    title: "Automatic Images",
    description: "Relevant, high-quality images are automatically selected and placed to enhance your message.",
  },
  {
    icon: "Layout",
    title: "Multiple Templates",
    description: "Choose from a variety of stunning templates for business, education, marketing, and more.",
  },
  {
    icon: "Zap",
    title: "Lightning Fast",
    description: "Generate complete presentations in seconds, not hours. Focus on your message, not the design.",
  },
  {
    icon: "Layers",
    title: "Edit & Customize",
    description: "Full control to edit text, swap images, and customize every aspect of your slides.",
  },
];

const Features = () => {
  const { settings, loading } = useSiteSettings();
  
  // Use settings features (max 6) or default features
  const features = settings.features && settings.features.length > 0 
    ? settings.features.slice(0, 6)
    : defaultFeatures;

  return (
    <section id="features" className="py-12 lg:py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/20 via-background to-background" />
      
      {/* Floating gradient orbs - using theme CSS variables */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Powerful Features</span>
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            Everything You Need to Create{" "}
            <span className="gradient-text">Amazing Slides</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Our AI-powered platform combines cutting-edge technology with intuitive design 
            to make presentation creation effortless and enjoyable.
          </p>
        </div>

        {/* Features Grid - 3 columns with min-height to prevent CLS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const IconComponent = iconMap[feature.icon] || Brain;
            return (
              <div
                key={feature.title}
                className="group relative animate-fade-in min-h-[140px]"
                style={{ animationDelay: `${index * 0.1}s`, animationFillMode: 'both' }}
              >
                {/* Gradient border overlay - theme colors */}
                <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-br from-primary/40 via-transparent to-secondary/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-[1px]" />
                
                {/* Card with enhanced styling and min-height for CLS prevention */}
                <div className="relative glass rounded-2xl p-6 border border-border/40 hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 h-full min-h-[140px] bg-gradient-to-br from-muted/30 to-muted/10">
                  {/* Left-aligned content with flex row */}
                  <div className="flex items-start gap-4">
                    {/* Icon with theme gradient */}
                    <div className="relative flex-shrink-0">
                      <div className="absolute inset-0 rounded-xl gradient-primary blur-lg opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
                      <div className="relative inline-flex p-3 rounded-xl gradient-primary group-hover:scale-110 transition-transform duration-300">
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                    </div>

                    {/* Text content - left aligned */}
                    <div className="flex-1 text-left">
                      <h3 className="font-display text-lg font-semibold mb-2 text-foreground group-hover:text-primary transition-colors duration-300">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>

                  {/* Shimmer effect on hover */}
                  <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
