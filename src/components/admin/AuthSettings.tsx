import { useState } from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2, KeyRound, ExternalLink, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AuthSettings = () => {
  const { settings, updateSetting, loading } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleToggleGoogle = async (enabled: boolean) => {
    setSaving(true);
    const result = await updateSetting('auth', 'google_auth_enabled', enabled);
    setSaving(false);
    
    if (result.success) {
      toast({
        title: enabled ? 'Google Sign-in Enabled' : 'Google Sign-in Disabled',
        description: enabled 
          ? 'Users can now sign in with their Google account.' 
          : 'Google sign-in has been disabled.',
      });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update setting',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Google OAuth Toggle */}
      <div className="rounded-xl border border-border/50 bg-card p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-primary/10">
            <KeyRound className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-medium text-foreground">Google Sign-in</h3>
                <p className="text-sm text-muted-foreground">
                  Allow users to sign in with their Google account
                </p>
              </div>
              <div className="flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
                <Switch
                  checked={settings.google_auth_enabled}
                  onCheckedChange={handleToggleGoogle}
                  disabled={saving}
                />
              </div>
            </div>

            {/* Status indicator */}
            <div className={`flex items-center gap-2 p-3 rounded-lg ${settings.google_auth_enabled ? 'bg-green-500/10 border border-green-500/20' : 'bg-muted/50 border border-border/50'}`}>
              {settings.google_auth_enabled ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-green-600 dark:text-green-400">Google OAuth is enabled</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Google OAuth is disabled</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Setup Instructions */}
      <div className="rounded-xl border border-border/50 bg-card p-6">
        <h3 className="font-medium text-foreground mb-4">Setup Requirements</h3>
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-3">
            <p className="font-medium text-foreground">Before enabling Google Sign-in:</p>
            <ol className="list-decimal list-inside space-y-2 ml-2">
              <li>Go to <span className="text-primary">Google Cloud Console</span> and create OAuth credentials</li>
              <li>Set <strong>Authorized JavaScript origins</strong> to your domain</li>
              <li>Set <strong>Authorized redirect URL</strong> to: <code className="px-2 py-1 bg-muted rounded text-xs">https://xvldsoacpelhfajsurno.supabase.co/auth/v1/callback</code></li>
              <li>Configure <strong>Client ID</strong> and <strong>Client Secret</strong> in Lovable Cloud → Users → Auth Settings</li>
            </ol>
          </div>
          
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={() => window.open('https://console.cloud.google.com/apis/credentials', '_blank')}
          >
            <ExternalLink className="w-4 h-4" />
            Open Google Cloud Console
          </Button>
        </div>
      </div>

      {/* Additional Auth Providers Notice */}
      <div className="rounded-xl border border-dashed border-border/50 bg-muted/20 p-6">
        <h3 className="font-medium text-muted-foreground mb-2">More Providers Coming Soon</h3>
        <p className="text-sm text-muted-foreground">
          Support for GitHub, LinkedIn, Twitter, and other OAuth providers will be added in future updates.
        </p>
      </div>
    </div>
  );
};

export default AuthSettings;
