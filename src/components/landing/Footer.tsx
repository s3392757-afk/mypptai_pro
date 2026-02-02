import { 
  Sparkles, Twitter, Linkedin, Github, Youtube,
  LayoutGrid, DollarSign, Layout, BookOpen,
  Building2, MessageSquare, HelpCircle,
  FileText, Headphones, Smartphone, Monitor,
  Shield, FileCheck, Mail, Info
} from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Footer = () => {
  const { settings } = useSiteSettings();
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: "Features", href: "/#features", icon: LayoutGrid },
      { label: "Pricing", href: "/pricing", icon: DollarSign },
      { label: "Templates", href: "/templates", icon: Layout },
      { label: "Blog", href: "/blog", icon: BookOpen },
    ],
    company: [
      { label: "About", href: "/about", icon: Building2 },
      { label: "Blog", href: "/blog", icon: BookOpen },
      { label: "Contact", href: "/contact", icon: MessageSquare },
      { label: "FAQ", href: "/#faq", icon: HelpCircle },
    ],
    resources: [
      { label: "Documentation", href: "/blog", icon: FileText },
      { label: "Help Center", href: "/contact", icon: Headphones },
      { label: "Mobile Guide", href: "/blog/create-slides-mobile", icon: Smartphone },
      { label: "Desktop Guide", href: "/blog/create-slides-desktop", icon: Monitor },
    ],
    legal: [
      { label: "Privacy", href: "/privacy", icon: Shield },
      { label: "Terms", href: "/terms", icon: FileCheck },
      { label: "Contact", href: "/contact", icon: Mail },
      { label: "About", href: "/about", icon: Info },
    ],
  };

  const socialLinks = [
    { icon: Twitter, href: settings.social_links?.twitter || "#", label: "Twitter" },
    { icon: Linkedin, href: settings.social_links?.linkedin || "#", label: "LinkedIn" },
    { icon: Github, href: settings.social_links?.github || "#", label: "GitHub" },
    { icon: Youtube, href: settings.social_links?.youtube || "#", label: "YouTube" },
  ];

  return (
    <footer className="relative pt-16 pb-8 border-t border-border/30 bg-gradient-to-b from-background to-muted/20">
      {/* Decorative gradient orbs - using theme colors */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="col-span-2">
            <a href="/" className="flex items-center gap-2 mb-4 group">
              <div className="relative">
                <div className="absolute inset-0 gradient-primary rounded-lg blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                <div className="relative gradient-primary p-2 rounded-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="font-display font-bold text-xl gradient-text">
                {settings.app_name || 'SlideAI'}
              </span>
            </a>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs leading-relaxed">
              Create stunning presentations in seconds with the power of AI. 
              Professional slides, effortless creation.
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-xl glass border border-border/40 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Product</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                  >
                    <link.icon className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                    <span className="font-medium">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                  >
                    <link.icon className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                    <span className="font-medium">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Resources</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                  >
                    <link.icon className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                    <span className="font-medium">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                  >
                    <link.icon className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                    <span className="font-medium">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} {settings.app_name || 'SlideAI'}. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Made with</span>
            <span className="text-red-500">❤️</span>
            <span>using AI technology</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
