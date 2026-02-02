import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, Menu, X, Zap, TrendingUp, LogOut, LayoutDashboard, Settings, ChevronDown, Shield,
  LayoutGrid, DollarSign, BookOpen, HelpCircle, Flame
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuota } from "@/hooks/useQuota";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useAuthModal } from "@/contexts/AuthModalContext";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface NavbarProps {
  isAnnouncementVisible?: boolean;
}

const Navbar = ({ isAnnouncementVisible = false }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { user, session, loading, signOut } = useAuth();
  const { quota, loading: quotaLoading } = useQuota();
  const { settings } = useSiteSettings();
  const { openAuthModal } = useAuthModal();

  const checkAdminRole = useCallback(async () => {
    if (!session) return false;
    
    try {
      const { data, error } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin',
      });
      
      if (error) throw error;
      return data === true;
    } catch (error) {
      console.error('Error checking admin role:', error);
      return false;
    }
  }, [session]);

  useEffect(() => {
    const checkAdmin = async () => {
      if (session) {
        const adminStatus = await checkAdminRole();
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, [session, checkAdminRole]);

  const getPlanBadgeVariant = (plan: string) => {
    switch (plan) {
      case "enterprise":
        return "default";
      case "pro":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getPlanLabel = (plan: string) => {
    return plan.charAt(0).toUpperCase() + plan.slice(1);
  };

  const getUserInitials = (email: string) => {
    return email.charAt(0).toUpperCase();
  };

  const navLinks = [
    { label: "Features", href: "#features", icon: LayoutGrid },
    { label: "Pricing", href: "#pricing", icon: DollarSign },
    { label: "Blog", href: "/blog", isRoute: true, icon: BookOpen },
    { label: "FAQ", href: "#faq", icon: HelpCircle },
  ];

  const renderAuthButtons = () => {
    if (loading) {
      return (
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      );
    }

    if (user) {
      return (
        <div className="flex items-center gap-3">
          {/* Plan Badge & Credits */}
          {quotaLoading ? (
            <Skeleton className="h-6 w-24" />
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-border/50">
              <Badge variant={getPlanBadgeVariant(quota.plan_type)} className="text-xs font-medium">
                {getPlanLabel(quota.plan_type)}
              </Badge>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground cursor-help">
                      <Zap className="w-3 h-3 text-primary" />
                      <span className="font-medium">
                        {quota.plan_type === "enterprise" ? "∞" : `${quota.credits_used}/${quota.credits_limit}`}
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[200px]">
                    <div className="space-y-2 text-xs">
                      <p className="font-medium">Credits Usage</p>
                      <p className="text-muted-foreground">
                        {quota.plan_type === "enterprise" 
                          ? "Unlimited credits with Enterprise plan" 
                          : `${quota.credits_limit - quota.credits_used} credits remaining`}
                      </p>
                      <p className="text-muted-foreground">Resets monthly on billing date</p>
                      {quota.plan_type === "free" && (
                        <Link to="/pricing" className="flex items-center gap-1 text-primary hover:underline">
                          <TrendingUp className="w-3 h-3" />
                          Upgrade for more credits
                        </Link>
                      )}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
          
          {/* User Avatar Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center gap-2 px-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground text-sm font-medium">
                    {getUserInitials(user.email || 'U')}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-background border border-border">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Account</p>
                  <p className="text-xs leading-none text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/dashboard" className="flex items-center cursor-pointer">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem asChild>
                  <Link to="/admin" className="flex items-center cursor-pointer">
                    <Shield className="mr-2 h-4 w-4" />
                    Admin Panel
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut} className="text-destructive focus:text-destructive cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    }

    const isDealActive = settings.announcement_enabled;

    return (
      <div className="flex items-center gap-2">
        {isDealActive && (
          <Badge variant="destructive" className="animate-pulse flex items-center gap-1 text-xs">
            <Flame className="w-3 h-3" />
            50% OFF
          </Badge>
        )}
        <Button 
          variant="gradient" 
          size="sm"
          onClick={() => openAuthModal({})}
        >
          Get Started Free
        </Button>
      </div>
    );
  };

  const renderMobileAuthButtons = () => {
    if (loading) {
      return (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      );
    }

    if (user) {
      return (
        <>
          <Link to="/dashboard" onClick={() => setIsOpen(false)}>
            <Button variant="ghost" className="w-full justify-start gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Button>
          </Link>
          <Button variant="ghost" className="justify-start gap-2" onClick={signOut}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </>
      );
    }

    const isDealActive = settings.announcement_enabled;

    return (
      <div className="flex items-center gap-2">
        {isDealActive && (
          <Badge variant="destructive" className="animate-pulse flex items-center gap-1 text-xs shrink-0">
            <Flame className="w-3 h-3" />
            50% OFF
          </Badge>
        )}
        <Button 
          variant="gradient" 
          className="w-full"
          onClick={() => {
            setIsOpen(false);
            openAuthModal({});
          }}
        >
          Get Started Free
        </Button>
      </div>
    );
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        const offset = 100; // Account for sticky header
        const elementPosition = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - offset,
          behavior: 'smooth'
        });
      }
      setIsOpen(false);
    }
  };

  return (
    <nav className={cn(
      "sticky z-[90] bg-background/95 backdrop-blur-md border-b border-border/30 transition-all",
      isAnnouncementVisible ? "top-[36px] sm:top-[44px]" : "top-0"
    )}>
      <div className="container mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 group">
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

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-semibold">{link.label}</span>
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-semibold">{link.label}</span>
                </a>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            {renderAuthButtons()}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-foreground"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border/30 animate-fade-in bg-background/95 backdrop-blur-md">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return link.isRoute ? (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors py-3 px-2 rounded-lg hover:bg-muted/50"
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold">{link.label}</span>
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleAnchorClick(e, link.href)}
                    className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors py-3 px-2 rounded-lg hover:bg-muted/50"
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold">{link.label}</span>
                  </a>
                );
              })}
              <div className="flex flex-col gap-2 pt-4 border-t border-border/30">
                {renderMobileAuthButtons()}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
