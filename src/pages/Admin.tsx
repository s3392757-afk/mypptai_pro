import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageLoader } from '@/components/ui/PageLoader';
import { 
  Users, BarChart3, Settings, Shield, 
  Search, Crown, Zap, Rocket, Loader2, Sparkles,
  Palette, Globe, Home, DollarSign, FileText, LayoutGrid, BookOpen, Mail, Layers, Megaphone, KeyRound
} from 'lucide-react';
import PasswordChange from '@/components/admin/PasswordChange';
import BrandingSettings from '@/components/admin/BrandingSettings';
import SEOSettings from '@/components/admin/SEOSettings';
import HomepageSettings from '@/components/admin/HomepageSettings';
import PricingSettings from '@/components/admin/PricingSettings';
import ContentSettings from '@/components/admin/ContentSettings';
import FeaturesSettings from '@/components/admin/FeaturesSettings';
import HowItWorksSettings from '@/components/admin/HowItWorksSettings';
import PagesSettings from '@/components/admin/PagesSettings';
import MessagesSettings from '@/components/admin/MessagesSettings';
import AnnouncementSettings from '@/components/admin/AnnouncementSettings';
import AuthSettings from '@/components/admin/AuthSettings';
import { AdminStatsCharts } from '@/components/admin/AdminStatsCharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppHeader } from '@/components/layout/AppHeader';
import { useAdmin, AdminUser } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { formatDistanceToNow } from 'date-fns';

const StatCard = ({ label, value, icon: Icon, color }: { 
  label: string; 
  value: number | string; 
  icon: any; 
  color: string;
}) => (
  <div className="rounded-xl border border-border/50 bg-card p-6">
    <div className="flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-display font-bold text-foreground">{value}</p>
      </div>
    </div>
  </div>
);

const UserEditDialog = ({ user, onSave }: { user: AdminUser; onSave: (plan: string, limit: number, used: number) => void }) => {
  const [plan, setPlan] = useState(user.plan_type);
  const [limit, setLimit] = useState(user.credits_limit);
  const [used, setUsed] = useState(user.credits_used);

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit User: {user.email}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 pt-4">
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Plan</label>
          <Select value={plan} onValueChange={setPlan}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Credits Limit</label>
          <Input 
            type="number" 
            value={limit} 
            onChange={(e) => setLimit(parseInt(e.target.value) || 0)} 
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Credits Used</label>
          <Input 
            type="number" 
            value={used} 
            onChange={(e) => setUsed(parseInt(e.target.value) || 0)} 
          />
        </div>
        <Button className="w-full" onClick={() => onSave(plan, limit, used)}>
          Save Changes
        </Button>
      </div>
    </DialogContent>
  );
};

const Admin = () => {
  const { user } = useAuth();
  const { 
    isAdmin, 
    users, 
    stats, 
    settings, 
    loading, 
    updateUserPlan, 
    setUserRole,
    saveSetting 
  } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (loading) {
    return <PageLoader variant="admin" />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Shield className="w-16 h-16 text-destructive mb-4" />
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">Access Denied</h1>
        <p className="text-muted-foreground mb-6">You don't have admin privileges.</p>
        <Link to="/dashboard">
          <Button>Go to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );


  const planIcon = (plan: string) => {
    switch (plan) {
      case 'pro': return <Crown className="w-4 h-4 text-primary" />;
      case 'enterprise': return <Rocket className="w-4 h-4 text-secondary" />;
      default: return <Zap className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader showBack backTo="/dashboard" backLabel="Dashboard" title="Admin Panel" />

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="stats" className="space-y-6">
          <TabsList className="flex flex-wrap gap-1 h-auto p-1">
            <TabsTrigger value="stats" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Stats</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger value="branding" className="gap-2">
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">Branding</span>
            </TabsTrigger>
            <TabsTrigger value="seo" className="gap-2">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">SEO</span>
            </TabsTrigger>
            <TabsTrigger value="homepage" className="gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Homepage</span>
            </TabsTrigger>
            <TabsTrigger value="pricing" className="gap-2">
              <DollarSign className="w-4 h-4" />
              <span className="hidden sm:inline">Pricing</span>
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-2">
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Features</span>
            </TabsTrigger>
            <TabsTrigger value="howitworks" className="gap-2">
              <Layers className="w-4 h-4" />
              <span className="hidden sm:inline">How It Works</span>
            </TabsTrigger>
            <TabsTrigger value="content" className="gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Content</span>
            </TabsTrigger>
            <TabsTrigger value="pages" className="gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Pages</span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="gap-2">
              <Mail className="w-4 h-4" />
              <span className="hidden sm:inline">Messages</span>
            </TabsTrigger>
            <TabsTrigger value="announcement" className="gap-2">
              <Megaphone className="w-4 h-4" />
              <span className="hidden sm:inline">Announcement</span>
            </TabsTrigger>
            <TabsTrigger value="auth" className="gap-2">
              <KeyRound className="w-4 h-4" />
              <span className="hidden sm:inline">Auth</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Stats Tab */}
          <TabsContent value="stats" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Dashboard Overview</h2>
            {stats ? (
              <AdminStatsCharts stats={stats} />
            ) : (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            )}
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-foreground">User Management</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
            </div>

            <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">{u.email}</p>
                          <p className="text-sm text-muted-foreground">{u.display_name || 'No name'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {planIcon(u.plan_type)}
                          <span className="capitalize">{u.plan_type}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {u.credits_used} / {u.credits_limit}
                      </TableCell>
                      <TableCell>
                        <Select 
                          value={u.role} 
                          onValueChange={(role) => setUserRole(u.id, role)}
                        >
                          <SelectTrigger className="w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="moderator">Moderator</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">Edit</Button>
                          </DialogTrigger>
                          <UserEditDialog 
                            user={u} 
                            onSave={(plan, limit, used) => updateUserPlan(u.id, plan, limit, used)} 
                          />
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Branding Tab */}
          <TabsContent value="branding" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Branding Settings</h2>
            <BrandingSettings />
          </TabsContent>

          {/* SEO Tab */}
          <TabsContent value="seo" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">SEO Settings</h2>
            <SEOSettings />
          </TabsContent>

          {/* Homepage Tab */}
          <TabsContent value="homepage" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Homepage Settings</h2>
            <HomepageSettings />
          </TabsContent>

          {/* Pricing Tab */}
          <TabsContent value="pricing" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Pricing Configuration</h2>
            <PricingSettings />
          </TabsContent>

          {/* Features Tab */}
          <TabsContent value="features" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Features Section</h2>
            <FeaturesSettings />
          </TabsContent>

          {/* How It Works Tab */}
          <TabsContent value="howitworks" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">How It Works Section</h2>
            <HowItWorksSettings />
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Content Management</h2>
            <ContentSettings />
          </TabsContent>

          {/* Pages Tab */}
          <TabsContent value="pages" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Static Pages</h2>
            <PagesSettings />
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Contact Messages</h2>
            <MessagesSettings />
          </TabsContent>

          {/* Announcement Tab */}
          <TabsContent value="announcement" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Announcement Bar</h2>
            <AnnouncementSettings />
          </TabsContent>

          {/* Auth Tab */}
          <TabsContent value="auth" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Authentication Settings</h2>
            <AuthSettings />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Account Security</h2>
            <PasswordChange />

            <h2 className="font-display text-2xl font-bold text-foreground mt-8">API Configuration</h2>
            
            <div className="rounded-xl border border-border/50 bg-card p-6 max-w-2xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">API Keys Secured</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    API keys for DeepSeek, Pixabay, and other services are securely stored as environment secrets 
                    and are never exposed in the database or client-side code.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>DEEPSEEK_API_KEY - AI slide generation</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>PIXABAY_API_KEY - Image search</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>STRIPE_SECRET_KEY - Payments</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    To update API keys, contact your system administrator or update them in the backend secrets configuration.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
