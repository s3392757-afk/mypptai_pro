import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useQuota } from '@/hooks/useQuota';
import { useTheme } from '@/contexts/ThemeContext';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Sparkles,
  Zap,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  CreditCard,
  TrendingUp,
  Shield,
  ArrowLeft,
  ChevronDown,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';

interface AppHeaderProps {
  showBack?: boolean;
  backTo?: string;
  backLabel?: string;
  title?: string;
}

export const AppHeader = ({ showBack, backTo = '/dashboard', backLabel = 'Back', title }: AppHeaderProps) => {
  const { user, session, signOut } = useAuth();
  const { quota, loading: quotaLoading } = useQuota();
  const { theme, toggleTheme } = useTheme();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!session) return;
      const { data } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin',
      });
      setIsAdmin(data === true);
    };
    checkAdmin();
  }, [session]);

  const getPlanBadgeVariant = (planType: string) => {
    switch (planType) {
      case 'pro': return 'default';
      case 'enterprise': return 'secondary';
      default: return 'outline';
    }
  };

  const getPlanLabel = (planType: string) => {
    switch (planType) {
      case 'pro': return 'Pro';
      case 'enterprise': return 'Enterprise';
      default: return 'Free';
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-4">
          {showBack && (
            <Link to={backTo}>
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">{backLabel}</span>
              </Button>
            </Link>
          )}
          
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="p-1.5 rounded-lg shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow" style={{ background: 'var(--gradient-primary)' }}>
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">
              {title || settings.app_name}
            </span>
          </Link>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9">
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Toggle {theme === 'dark' ? 'light' : 'dark'} mode</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Plan & Credits */}
          {user && (
            <>
              {quotaLoading ? (
                <Skeleton className="h-6 w-16 sm:w-24" />
              ) : (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-muted/50 border border-border/50 cursor-help">
                        <Badge variant={getPlanBadgeVariant(quota.plan_type)} className="text-[10px] sm:text-xs font-medium h-4 sm:h-5 px-1.5 sm:px-2 hidden sm:inline-flex">
                          {getPlanLabel(quota.plan_type)}
                        </Badge>
                        <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
                          <Zap className="w-3 h-3" />
                          <span className="font-medium">
                            {quota.plan_type === 'enterprise' ? '∞' : `${quota.credits_used}/${quota.credits_limit}`}
                          </span>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="end" className="max-w-[220px]">
                      <div className="space-y-2 text-xs">
                        <p className="font-semibold">Credits Usage</p>
                        <p className="text-muted-foreground">
                          {quota.plan_type === 'enterprise' 
                            ? 'Unlimited credits with Enterprise plan' 
                            : `${quota.credits_limit - quota.credits_used} credits remaining`}
                        </p>
                        <p className="text-muted-foreground">Resets monthly on billing date</p>
                        {quota.plan_type === 'free' && (
                          <Link to="/pricing" className="flex items-center gap-1 text-primary hover:underline pt-1">
                            <TrendingUp className="w-3 h-3" />
                            Upgrade for more credits
                          </Link>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </>
          )}

          {/* User Menu */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 h-9 pl-2 pr-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">{quota.plan_type} Plan</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/settings" className="cursor-pointer">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/pricing" className="cursor-pointer">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Upgrade Plan
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="cursor-pointer">
                      <Shield className="w-4 h-4 mr-2" />
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
};
