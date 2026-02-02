import { Edit3, Layers, Download } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const defaultSteps = [
  {
    step: 1,
    icon: "Edit3",
    title: "Enter Your Topic",
    description: "Simply type in your presentation topic or paste your content. Our AI will understand and structure it perfectly.",
  },
  {
    step: 2,
    icon: "Layers",
    title: "AI Generates Slides",
    description: "Watch as our AI creates beautiful, professional slides with compelling content, images, and perfect layouts.",
  },
  {
    step: 3,
    icon: "Download",
    title: "Export & Present",
    description: "Download your presentation as PDF or PowerPoint, or present directly from the browser. It's that simple!",
  },
];

const iconMap: Record<string, React.ElementType> = {
  Edit3,
  Layers,
  Download,
};

const HowItWorks = () => {
  const { settings } = useSiteSettings();
  
  const steps = settings.how_it_works && settings.how_it_works.length > 0 
    ? settings.how_it_works 
    : defaultSteps;

  return (
    <section id="how-it-works" className="py-12 lg:py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      {/* Decorative elements - using theme colors */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute top-1/2 right-0 w-72 h-72 bg-secondary/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
            <Layers className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Simple Process</span>
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Create professional presentations in three simple steps. No design skills needed.
          </p>
        </div>

        {/* Steps */}
        <div className="relative max-w-5xl mx-auto">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent -translate-y-1/2" />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6">
            {steps.map((step, index) => {
              const IconComponent = iconMap[step.icon] || Edit3;
              return (
                <div
                  key={step.step}
                  className="group relative animate-fade-in"
                  style={{ animationDelay: `${index * 0.15}s`, animationFillMode: 'both' }}
                >
                  {/* Card */}
                  <div className="relative glass rounded-2xl p-8 border border-border/40 hover:border-primary/40 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-primary/10 h-full bg-gradient-to-br from-muted/30 to-muted/10 text-center">
                    {/* Step number badge */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-primary/20">
                      {step.step}
                    </div>
                    
                    {/* Icon */}
                    <div className="relative inline-flex mb-6 mt-2">
                      <div className="absolute inset-0 rounded-2xl gradient-primary blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-300" />
                      <div className="relative inline-flex p-4 rounded-2xl bg-primary/10 border border-primary/20 group-hover:scale-110 transition-transform duration-300">
                        <IconComponent className="w-8 h-8 text-primary" />
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-display text-xl font-semibold mb-3 text-foreground group-hover:text-primary transition-colors duration-300">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>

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
      </div>
    </section>
  );
};

export default HowItWorks;
