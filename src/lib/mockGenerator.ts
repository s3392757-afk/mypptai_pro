import { Slide, SlideType, GeneratorSettings } from "@/types/slides";

const generateId = () => Math.random().toString(36).substring(2, 9);

const contentPatterns: Record<string, { titles: string[]; bullets: string[][] }> = {
  business: {
    titles: [
      "Executive Summary",
      "Market Analysis",
      "Growth Strategy",
      "Financial Projections",
      "Key Milestones",
      "Team & Leadership",
      "Competitive Advantage",
      "Next Steps",
    ],
    bullets: [
      ["Revenue growth of 45% YoY", "Expanded to 3 new markets", "Customer base doubled"],
      ["Market size: $50B globally", "Growing at 12% annually", "Key trends favor our solution"],
      ["Focus on enterprise clients", "Launch mobile platform", "Strategic partnerships"],
      ["Break-even in Q3 2025", "Projected revenue: $10M", "Healthy profit margins"],
      ["Product launch: Q1", "Series B funding: Q2", "International expansion: Q4"],
      ["Experienced leadership team", "20+ years combined expertise", "Track record of success"],
      ["Proprietary technology", "First-mover advantage", "Strong brand recognition"],
      ["Schedule follow-up meeting", "Review proposal", "Begin pilot program"],
    ],
  },
  education: {
    titles: [
      "Learning Objectives",
      "Key Concepts",
      "Deep Dive",
      "Case Studies",
      "Practical Applications",
      "Discussion Points",
      "Summary",
      "Resources",
    ],
    bullets: [
      ["Understand core principles", "Apply knowledge practically", "Develop critical thinking"],
      ["Foundation of the subject", "Building blocks for mastery", "Essential terminology"],
      ["Detailed analysis", "Supporting evidence", "Expert perspectives"],
      ["Real-world examples", "Success stories", "Lessons learned"],
      ["Hands-on exercises", "Team activities", "Individual assignments"],
      ["Questions for reflection", "Group dialogue topics", "Debate points"],
      ["Key takeaways", "Main learning points", "Action items"],
      ["Recommended reading", "Online resources", "Contact information"],
    ],
  },
  technology: {
    titles: [
      "Tech Overview",
      "Architecture",
      "Features & Benefits",
      "Implementation",
      "Security & Compliance",
      "Performance Metrics",
      "Roadmap",
      "Q&A",
    ],
    bullets: [
      ["Next-gen technology stack", "Cloud-native architecture", "AI-powered features"],
      ["Microservices design", "Scalable infrastructure", "Real-time processing"],
      ["Intuitive user interface", "99.9% uptime guarantee", "24/7 support"],
      ["Phased rollout plan", "Training included", "Migration support"],
      ["SOC 2 certified", "GDPR compliant", "End-to-end encryption"],
      ["50ms response time", "10x faster processing", "Zero downtime deployments"],
      ["Q1: Beta launch", "Q2: Public release", "Q3: Enterprise features"],
      ["Contact our team", "Schedule a demo", "Start free trial"],
    ],
  },
  default: {
    titles: [
      "Introduction",
      "Background",
      "Main Points",
      "Analysis",
      "Findings",
      "Recommendations",
      "Conclusion",
      "Thank You",
    ],
    bullets: [
      ["Welcome to the presentation", "Overview of topics", "Goals and objectives"],
      ["Context and history", "Current situation", "Challenges faced"],
      ["Key point one", "Key point two", "Key point three"],
      ["Data-driven insights", "Expert opinions", "Trend analysis"],
      ["Major discoveries", "Supporting evidence", "Statistical findings"],
      ["Actionable steps", "Best practices", "Strategic initiatives"],
      ["Summary of key points", "Final thoughts", "Call to action"],
      ["Questions welcome", "Contact information", "Additional resources"],
    ],
  },
};

const quotes = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
];

const detectTopic = (prompt: string): string => {
  const lowerPrompt = prompt.toLowerCase();
  if (lowerPrompt.includes("business") || lowerPrompt.includes("company") || lowerPrompt.includes("startup") || lowerPrompt.includes("pitch")) {
    return "business";
  }
  if (lowerPrompt.includes("education") || lowerPrompt.includes("learn") || lowerPrompt.includes("course") || lowerPrompt.includes("training")) {
    return "education";
  }
  if (lowerPrompt.includes("tech") || lowerPrompt.includes("software") || lowerPrompt.includes("app") || lowerPrompt.includes("product")) {
    return "technology";
  }
  return "default";
};

const getSlideTypes = (count: number): SlideType[] => {
  const types: SlideType[] = ['title'];
  const middleCount = count - 2;
  
  for (let i = 0; i < middleCount; i++) {
    const rand = Math.random();
    if (rand < 0.5) {
      types.push('content');
    } else if (rand < 0.7) {
      types.push('two-column');
    } else if (rand < 0.85) {
      types.push('image');
    } else {
      types.push('quote');
    }
  }
  
  types.push('closing');
  return types;
};

export const generateSlides = async (
  prompt: string,
  settings: GeneratorSettings,
  onProgress: (progress: number, step: string) => void
): Promise<Slide[]> => {
  const topic = detectTopic(prompt);
  const patterns = contentPatterns[topic];
  const slideTypes = getSlideTypes(settings.slideCount);
  const slides: Slide[] = [];

  // Extract main topic from prompt for title
  const words = prompt.split(' ').slice(0, 5).join(' ');
  const mainTitle = prompt.length > 50 ? words + '...' : prompt;

  for (let i = 0; i < slideTypes.length; i++) {
    const progress = ((i + 1) / slideTypes.length) * 100;
    const step = `Generating slide ${i + 1} of ${slideTypes.length}...`;
    onProgress(progress, step);

    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 400));

    const type = slideTypes[i];
    const contentIndex = Math.min(i, patterns.titles.length - 1);

    let slide: Slide = {
      id: generateId(),
      type,
      title: '',
    };

    switch (type) {
      case 'title':
        slide.title = mainTitle.charAt(0).toUpperCase() + mainTitle.slice(1);
        slide.subtitle = "An AI-Generated Presentation";
        break;

      case 'content':
        slide.title = patterns.titles[contentIndex];
        slide.content = patterns.bullets[contentIndex];
        break;

      case 'two-column':
        slide.title = patterns.titles[contentIndex];
        slide.leftColumn = patterns.bullets[contentIndex].slice(0, 2);
        slide.rightColumn = patterns.bullets[Math.min(contentIndex + 1, patterns.bullets.length - 1)].slice(0, 2);
        break;

      case 'image':
        slide.title = patterns.titles[contentIndex];
        slide.content = patterns.bullets[contentIndex].slice(0, 2);
        slide.imageUrl = `https://images.unsplash.com/photo-${1550000000000 + Math.floor(Math.random() * 50000000)}?w=800&h=600&fit=crop`;
        break;

      case 'quote':
        const quote = quotes[Math.floor(Math.random() * quotes.length)];
        slide.title = quote.text;
        slide.quoteAuthor = quote.author;
        break;

      case 'closing':
        slide.title = "Thank You";
        slide.subtitle = "Questions & Discussion";
        slide.content = ["Contact us for more information", "Let's connect and collaborate"];
        break;
    }

    slides.push(slide);
  }

  return slides;
};
