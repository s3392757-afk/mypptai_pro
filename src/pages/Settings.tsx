import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuota } from '@/hooks/useQuota';
import { useSubscription, PLAN_DETAILS, STRIPE_PRICES } from '@/hooks/useSubscription';
import { useTheme } from '@/contexts/ThemeContext';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  User,
  CreditCard,
  Settings as SettingsIcon,
  Crown,
  Zap,
  Rocket,
  Check,
  Loader2,
  Sun,
  Moon,
  ExternalLink,
  Calendar,
  Receipt,
  Download,
  FileText,
} from 'lucide-react';

interface Invoice {
  id: string;
  number: string | null;
  amount: number;
  currency: string;
  status: string | null;
  created: number;
  paid_at: number | null;
  invoice_pdf: string | null;
  hosted_invoice_url: string | null;
  description: string;
}

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  created: number;
  description: string;
}

interface BillingHistory {
  invoices: Invoice[];
  payments: Payment[];
}

const Settings = () => {
  const { user, session } = useAuth();
  const { quota, usagePercentage, refreshQuota } = useQuota();
  const { subscription, checkoutLoading, createCheckout, openCustomerPortal } = useSubscription();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [billingHistory, setBillingHistory] = useState<BillingHistory>({ invoices: [], payments: [] });
  const [billingLoading, setBillingLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();
      
      if (data?.display_name) {
        setDisplayName(data.display_name);
      }
    };
    fetchProfile();
  }, [user]);

  const fetchBillingHistory = useCallback(async () => {
    if (!session?.access_token) return;
    
    setBillingLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('billing-history', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        console.error('Error fetching billing history:', error);
        return;
      }

      if (data) {
        setBillingHistory(data as BillingHistory);
      }
    } catch (error) {
      console.error('Error fetching billing history:', error);
    } finally {
      setBillingLoading(false);
    }
  }, [session]);

  // Fetch billing history when on subscription tab
  useEffect(() => {
    if (subscription.subscribed) {
      fetchBillingHistory();
    }
  }, [subscription.subscribed, fetchBillingHistory]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: displayName })
        .eq('id', user.id);

      if (error) throw error;
      
      toast({
        title: 'Profile updated',
        description: 'Your profile has been saved successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update profile. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string | null) => {
    if (status === 'paid') return <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20">Paid</Badge>;
    if (status === 'open') return <Badge variant="outline">Open</Badge>;
    if (status === 'succeeded') return <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20">Succeeded</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };

  const planIcons = {
    free: Zap,
    pro: Crown,
    enterprise: Rocket,
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader showBack backTo="/dashboard" backLabel="Dashboard" />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="profile" className="gap-2">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger value="subscription" className="gap-2">
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">Plan</span>
            </TabsTrigger>
            <TabsTrigger value="billing" className="gap-2">
              <Receipt className="w-4 h-4" />
              <span className="hidden sm:inline">Billing</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="gap-2">
              <SettingsIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Preferences</span>
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b border-border/50">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-violet-400 flex items-center justify-center">
                    <User className="w-8 h-8 text-background" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{displayName || 'No name set'}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={user?.email || ''}
                    disabled
                    className="bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                <Button onClick={handleSaveProfile} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Current Plan
                  <Badge variant={quota.plan_type === 'free' ? 'outline' : 'default'}>
                    {quota.plan_type.charAt(0).toUpperCase() + quota.plan_type.slice(1)}
                  </Badge>
                </CardTitle>
                <CardDescription>Your subscription and usage details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${
                    quota.plan_type === 'enterprise' ? 'bg-secondary/10' : 
                    quota.plan_type === 'pro' ? 'bg-primary/10' : 'bg-muted'
                  }`}>
                    {(() => {
                      const Icon = planIcons[quota.plan_type];
                      return <Icon className={`w-6 h-6 ${
                        quota.plan_type === 'enterprise' ? 'text-secondary' : 
                        quota.plan_type === 'pro' ? 'text-primary' : 'text-muted-foreground'
                      }`} />;
                    })()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {PLAN_DETAILS[quota.plan_type].name} Plan
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {quota.plan_type === 'enterprise' 
                        ? 'Unlimited presentations' 
                        : `${quota.credits_limit} presentations/month`}
                    </p>
                  </div>
                  {subscription.subscribed && (
                    <Button variant="outline" size="sm" onClick={openCustomerPortal}>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Manage
                    </Button>
                  )}
                </div>

                {quota.plan_type !== 'enterprise' && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Credits Used</span>
                      <span className="font-medium text-foreground">
                        {quota.credits_used} / {quota.credits_limit}
                      </span>
                    </div>
                    <Progress value={usagePercentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {quota.credits_remaining} credits remaining this month
                    </p>
                  </div>
                )}

                {subscription.subscription_end && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    Next billing: {new Date(subscription.subscription_end).toLocaleDateString()}
                  </div>
                )}
              </CardContent>
            </Card>

            {quota.plan_type !== 'enterprise' && (
              <div className="grid gap-4 md:grid-cols-2">
                {(['pro', 'enterprise'] as const).filter(plan => plan !== quota.plan_type).map((plan) => (
                  <Card key={plan} className={plan === 'pro' ? 'border-primary/50' : 'border-secondary/50'}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          {plan === 'pro' ? <Crown className="w-5 h-5 text-primary" /> : <Rocket className="w-5 h-5 text-secondary" />}
                          {PLAN_DETAILS[plan].name}
                        </CardTitle>
                        {plan === 'pro' && <Badge variant="default">Popular</Badge>}
                      </div>
                      <CardDescription>
                        <span className="text-2xl font-bold text-foreground">${PLAN_DETAILS[plan].price}</span>
                        <span className="text-muted-foreground">/month</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {PLAN_DETAILS[plan].features.map((feature, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Check className="w-4 h-4 text-primary" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Button
                        className="w-full"
                        variant={plan === 'pro' ? 'gradient' : 'secondary'}
                        onClick={() => createCheckout(STRIPE_PRICES[plan])}
                        disabled={checkoutLoading}
                      >
                        {checkoutLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          `Upgrade to ${PLAN_DETAILS[plan].name}`
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Billing History Tab */}
          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Billing History</CardTitle>
                    <CardDescription>View your past invoices and payments</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={fetchBillingHistory} disabled={billingLoading}>
                    {billingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Refresh'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {billingLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                        <div className="flex items-center gap-4">
                          <Skeleton className="w-10 h-10 rounded-lg" />
                          <div className="space-y-2">
                            <Skeleton className="w-32 h-4" />
                            <Skeleton className="w-24 h-3" />
                          </div>
                        </div>
                        <Skeleton className="w-20 h-6" />
                      </div>
                    ))}
                  </div>
                ) : billingHistory.invoices.length === 0 && billingHistory.payments.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                      <Receipt className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-medium text-foreground mb-2">No billing history</h3>
                    <p className="text-sm text-muted-foreground">
                      Your invoices and payments will appear here once you upgrade
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Invoices */}
                    {billingHistory.invoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        className="flex items-center justify-between p-4 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {invoice.description}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {invoice.number ? `Invoice ${invoice.number}` : 'Invoice'} • {formatDate(invoice.created)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-foreground">
                              {formatCurrency(invoice.amount, invoice.currency)}
                            </p>
                            {getStatusBadge(invoice.status)}
                          </div>
                          {invoice.invoice_pdf && (
                            <Button
                              variant="ghost"
                              size="icon"
                              asChild
                            >
                              <a href={invoice.invoice_pdf} target="_blank" rel="noopener noreferrer">
                                <Download className="w-4 h-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* One-time payments */}
                    {billingHistory.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-4 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-secondary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {payment.description}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Payment • {formatDate(payment.created)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">
                            {formatCurrency(payment.amount, payment.currency)}
                          </p>
                          {getStatusBadge(payment.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {subscription.subscribed && (
              <Card>
                <CardHeader>
                  <CardTitle>Manage Billing</CardTitle>
                  <CardDescription>Update payment methods or download invoices</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" onClick={openCustomerPortal}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open Billing Portal
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize how SlideAI looks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    <div>
                      <p className="font-medium text-foreground">Dark Mode</p>
                      <p className="text-sm text-muted-foreground">
                        Use dark theme for better visibility in low light
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Actions</CardTitle>
                <CardDescription>Manage your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" onClick={refreshQuota}>
                  Refresh Subscription Status
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Settings;
