import { Star, Quote } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const defaultTestimonials = [
  {
    name: "Sarah Chen",
    role: "Marketing Director",
    company: "TechFlow Inc.",
    avatar: "SC",
    content: "SlideAI has completely transformed how our team creates presentations. What used to take hours now takes minutes. The AI understands context perfectly.",
    rating: 5,
  },
  {
    name: "Marcus Johnson",
    role: "Sales Manager",
    company: "GrowthLabs",
    avatar: "MJ",
    content: "I've tried many presentation tools, but SlideAI is on another level. The designs are beautiful and the AI suggestions are spot-on. My close rate has improved 30%.",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    role: "Professor",
    company: "Stanford University",
    avatar: "ER",
    content: "As an educator, I need to create engaging slides constantly. SlideAI saves me countless hours while producing better results than I could manually.",
    rating: 5,
  },
  {
    name: "David Kim",
    role: "Startup Founder",
    company: "InnovateTech",
    avatar: "DK",
    content: "We used SlideAI for our investor pitch deck and raised $2M. The professional quality of the slides definitely helped make a strong impression.",
    rating: 5,
  },
  {
    name: "Lisa Thompson",
    role: "Product Manager",
    company: "CloudScale",
    avatar: "LT",
    content: "The template variety and customization options are incredible. Every presentation looks unique and professional. Our stakeholders are always impressed.",
    rating: 5,
  },
  {
    name: "Alex Rivera",
    role: "Consultant",
    company: "Strategy Partners",
    avatar: "AR",
    content: "SlideAI is now essential to my workflow. I can deliver high-quality presentations to clients faster than ever. The ROI is incredible.",
    rating: 5,
  },
];

const Testimonials = () => {
  const { settings, loading } = useSiteSettings();
  
  const testimonials = loading || !settings.testimonials || settings.testimonials.length === 0 
    ? defaultTestimonials 
    : settings.testimonials;

  return (
    <section id="testimonials" className="py-12 lg:py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background" />

      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
            <Star className="w-4 h-4 text-primary fill-primary" />
            <span className="text-sm font-medium text-muted-foreground">Customer Love</span>
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            Loved by{" "}
            <span className="gradient-text">Thousands</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            See what our users have to say about transforming their presentation workflow with SlideAI.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.name + index}
              className="glass rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 group"
            >
              {/* Quote Icon */}
              <Quote className="w-8 h-8 text-primary/30 mb-4" />

              {/* Content */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-display font-semibold text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
