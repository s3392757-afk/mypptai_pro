import { Shield, LayoutDashboard, Presentation, User, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  variant?: 'admin' | 'dashboard' | 'editor' | 'auth' | 'default';
  title?: string;
  subtitle?: string;
  className?: string;
}

const variantConfig: Record<string, { icon: LucideIcon; defaultTitle: string; defaultSubtitle: string }> = {
  admin: {
    icon: Shield,
    defaultTitle: "Loading Admin Panel",
    defaultSubtitle: "Fetching users and settings"
  },
  dashboard: {
    icon: LayoutDashboard,
    defaultTitle: "Loading Dashboard",
    defaultSubtitle: "Preparing your presentations"
  },
  editor: {
    icon: Presentation,
    defaultTitle: "Loading Presentation",
    defaultSubtitle: "Preparing your slides"
  },
  auth: {
    icon: User,
    defaultTitle: "Checking Authentication",
    defaultSubtitle: "Verifying your session"
  },
  default: {
    icon: Sparkles,
    defaultTitle: "Loading",
    defaultSubtitle: "Please wait..."
  }
};

export const PageLoader = ({ 
  variant = 'default', 
  title, 
  subtitle, 
  className 
}: PageLoaderProps) => {
  const config = variantConfig[variant] || variantConfig.default;
  const Icon = config.icon;
  const displayTitle = title || config.defaultTitle;
  const displaySubtitle = subtitle || config.defaultSubtitle;

  return (
    <div className={cn(
      "min-h-screen bg-background flex items-center justify-center relative overflow-hidden",
      className
    )}>
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div 
          className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary/10 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} 
        />
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '0.5s' }} 
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center px-4">
        {/* Icon with animated background */}
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          
          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-primary rounded-full" />
          </div>
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-secondary rounded-full" />
          </div>
          
          {/* Main icon container */}
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
            <Icon className="w-10 h-10 text-primary-foreground animate-pulse" />
          </div>
        </div>

        {/* Text content */}
        <div className="space-y-2">
          <h2 className="text-xl font-display font-semibold text-foreground">
            {displayTitle}
          </h2>
          <p className="text-sm text-muted-foreground max-w-xs">
            {displaySubtitle}
          </p>
        </div>

        {/* Progress indicator dots */}
        <div className="flex items-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary/30 animate-pulse"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default PageLoader;
