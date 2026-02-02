import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, MessageCircleQuestion } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const defaultFaqs = [
  {
    question: "How does the AI generate presentations?",
    answer: "Our AI uses advanced language models to understand your topic and context. Simply describe what you want to present, and it generates an outline, content, and selects relevant images. You can then customize everything to your liking.",
  },
  {
    question: "What file formats can I export to?",
    answer: "You can export your presentations as PDF for sharing and printing, or as PowerPoint (.pptx) for further editing in Microsoft PowerPoint or Google Slides. You can also present directly from our platform.",
  },
  {
    question: "Can I edit the AI-generated content?",
    answer: "Absolutely! Every aspect of your presentation is fully editable. You can modify text, swap images, change layouts, adjust colors, and customize the design to match your brand and preferences.",
  },
  {
    question: "Do I need design skills to use SlideAI?",
    answer: "Not at all! SlideAI is designed for everyone. The AI handles the design decisions, ensuring your presentations look professional. Simply focus on your message, and we'll take care of the visual polish.",
  },
  {
    question: "How are images sourced for my presentations?",
    answer: "We use high-quality image APIs to find relevant, royalty-free images based on your content. You can also upload your own images or choose from our curated library of professional visuals.",
  },
  {
    question: "Is there a limit to how many slides I can create?",
    answer: "The number of presentations you can create depends on your plan. Free users get 3 presentations per month, Pro users get 100, and Enterprise users have unlimited access. Each presentation can have as many slides as you need.",
  },
];

const FAQ = () => {
  const { settings, loading } = useSiteSettings();
  
  const faqs = loading || !settings.faq || settings.faq.length === 0 
    ? defaultFaqs 
    : settings.faq;

  return (
    <section id="faq" className="py-12 lg:py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      {/* Decorative gradient orbs - using theme colors */}
      <div className="absolute top-1/4 left-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
            <HelpCircle className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">FAQ</span>
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            Frequently Asked{" "}
            <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Got questions? We've got answers. If you don't find what you're looking for,
            feel free to reach out to our support team.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="group relative glass rounded-xl border border-border/40 hover:border-primary/40 transition-all duration-300 overflow-hidden data-[state=open]:border-primary/50 data-[state=open]:shadow-lg data-[state=open]:shadow-primary/5"
              >
                {/* Gradient border overlay on open */}
                <div className="absolute -inset-[1px] rounded-xl bg-gradient-to-br from-primary/30 via-transparent to-secondary/30 opacity-0 group-data-[state=open]:opacity-100 transition-opacity duration-300 pointer-events-none" />
                
                <AccordionTrigger className="relative text-left font-display font-medium text-foreground hover:no-underline px-6 py-5 hover:text-primary transition-colors [&[data-state=open]]:text-primary">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center group-data-[state=open]:bg-primary transition-all duration-300">
                      <MessageCircleQuestion className="w-4 h-4 text-primary group-data-[state=open]:text-primary-foreground transition-colors duration-300" />
                    </div>
                    <span>{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="relative text-muted-foreground px-6 pb-5">
                  <div className="pl-12">
                    {faq.answer}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact prompt - Enhanced */}
        <div className="max-w-2xl mx-auto mt-12">
          <div className="relative rounded-2xl p-6 md:p-8 text-center overflow-hidden">
            {/* Glass background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-card/80 to-secondary/5 backdrop-blur-sm border border-border/50 rounded-2xl" />
            
            <div className="relative z-10">
              <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 mb-4">
                <MessageCircleQuestion className="w-6 h-6 text-primary" />
              </div>
              
              <h3 className="font-display text-xl md:text-2xl font-bold text-foreground mb-2">
                Still have questions?
              </h3>
              <p className="text-muted-foreground mb-5 text-sm md:text-base">
                Our friendly support team is here to help you get started
              </p>
              
              <a 
                href="/contact" 
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 hover:scale-[1.02] shadow-lg hover:shadow-xl hover:shadow-primary/25 transition-all duration-300"
              >
                <MessageCircleQuestion className="w-4 h-4" />
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
