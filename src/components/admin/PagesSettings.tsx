import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface AboutContent {
  story_title: string;
  story_paragraphs: string[];
  stats: { value: string; label: string }[];
  values: { icon: string; title: string; description: string }[];
  team: { name: string; role: string }[];
}

interface ContactContent {
  support_email: string;
  office_location: string;
  business_hours: string;
  live_chat_text: string;
}

const defaultAboutContent: AboutContent = {
  story_title: 'How It Started',
  story_paragraphs: [
    'In 2023, our founders were frustrated. As startup executives, they spent countless hours creating presentations instead of building their product.',
    'They asked a simple question: "Why can\'t AI just create these slides for us?" When they couldn\'t find a satisfactory solution, they built one.',
    'Today, our AI presentation maker helps thousands of professionals create stunning presentations in seconds.'
  ],
  stats: [
    { value: '100K+', label: 'Presentations Created' },
    { value: '50K+', label: 'Happy Users' },
    { value: '99.9%', label: 'Uptime' },
    { value: '4.9/5', label: 'User Rating' },
  ],
  values: [
    { icon: 'Zap', title: 'Speed & Efficiency', description: 'We believe your time is valuable. Our AI creates presentations in seconds.' },
    { icon: 'Target', title: 'Quality First', description: 'Every slide meets professional standards. No compromises.' },
    { icon: 'Users', title: 'User-Centric', description: 'Built by presenters, for presenters.' },
    { icon: 'Globe', title: 'Accessibility', description: 'Professional presentations for everyone.' },
  ],
  team: [
    { name: 'Alex Chen', role: 'CEO & Co-founder' },
    { name: 'Sarah Johnson', role: 'CTO & Co-founder' },
    { name: 'Mike Williams', role: 'Head of AI' },
    { name: 'Emily Brown', role: 'Head of Design' },
  ],
};

const defaultContactContent: ContactContent = {
  support_email: 'support@slideai.com',
  office_location: 'San Francisco, CA',
  business_hours: 'Mon-Fri, 9AM-6PM PST',
  live_chat_text: 'For Pro and Enterprise users',
};

const PagesSettings = () => {
  const { settings, loading, updateMultipleSettings } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  
  const [aboutContent, setAboutContent] = useState<AboutContent>(defaultAboutContent);
  const [contactContent, setContactContent] = useState<ContactContent>(defaultContactContent);

  useEffect(() => {
    if (!loading && settings) {
      if ((settings as any).about_content) {
        setAboutContent((settings as any).about_content);
      }
      if ((settings as any).contact_content) {
        setContactContent((settings as any).contact_content);
      }
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateMultipleSettings([
        { category: 'pages', key: 'about_content', value: aboutContent },
        { category: 'pages', key: 'contact_content', value: contactContent },
      ]);

      if (result.success) {
        invalidateSettingsCache();
        toast.success('Pages settings saved successfully');
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Tabs defaultValue="about" className="space-y-6">
        <TabsList>
          <TabsTrigger value="about">About Page</TabsTrigger>
          <TabsTrigger value="contact">Contact Page</TabsTrigger>
        </TabsList>

        <TabsContent value="about" className="space-y-6">
          {/* Story Section */}
          <div className="rounded-xl border border-border/50 bg-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-foreground">Company Story</h3>
            
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Story Title</label>
              <Input
                value={aboutContent.story_title}
                onChange={(e) => setAboutContent(prev => ({ ...prev, story_title: e.target.value }))}
                placeholder="How It Started"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-muted-foreground">Story Paragraphs</label>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setAboutContent(prev => ({ 
                    ...prev, 
                    story_paragraphs: [...prev.story_paragraphs, ''] 
                  }))}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {aboutContent.story_paragraphs.map((para, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Textarea
                    value={para}
                    onChange={(e) => setAboutContent(prev => ({
                      ...prev,
                      story_paragraphs: prev.story_paragraphs.map((p, i) => i === index ? e.target.value : p)
                    }))}
                    rows={2}
                  />
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setAboutContent(prev => ({
                      ...prev,
                      story_paragraphs: prev.story_paragraphs.filter((_, i) => i !== index)
                    }))}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Section */}
          <div className="rounded-xl border border-border/50 bg-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-foreground">Statistics</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setAboutContent(prev => ({
                  ...prev,
                  stats: [...prev.stats, { value: '', label: '' }]
                }))}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aboutContent.stats.map((stat, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">Value</label>
                    <Input
                      value={stat.value}
                      onChange={(e) => setAboutContent(prev => ({
                        ...prev,
                        stats: prev.stats.map((s, i) => i === index ? { ...s, value: e.target.value } : s)
                      }))}
                      placeholder="100K+"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">Label</label>
                    <Input
                      value={stat.label}
                      onChange={(e) => setAboutContent(prev => ({
                        ...prev,
                        stats: prev.stats.map((s, i) => i === index ? { ...s, label: e.target.value } : s)
                      }))}
                      placeholder="Happy Users"
                    />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setAboutContent(prev => ({
                      ...prev,
                      stats: prev.stats.filter((_, i) => i !== index)
                    }))}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Team Section */}
          <div className="rounded-xl border border-border/50 bg-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-foreground">Team Members</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setAboutContent(prev => ({
                  ...prev,
                  team: [...prev.team, { name: '', role: '' }]
                }))}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aboutContent.team.map((member, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">Name</label>
                    <Input
                      value={member.name}
                      onChange={(e) => setAboutContent(prev => ({
                        ...prev,
                        team: prev.team.map((m, i) => i === index ? { ...m, name: e.target.value } : m)
                      }))}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">Role</label>
                    <Input
                      value={member.role}
                      onChange={(e) => setAboutContent(prev => ({
                        ...prev,
                        team: prev.team.map((m, i) => i === index ? { ...m, role: e.target.value } : m)
                      }))}
                      placeholder="CEO"
                    />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setAboutContent(prev => ({
                      ...prev,
                      team: prev.team.filter((_, i) => i !== index)
                    }))}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="contact" className="space-y-6">
          <div className="rounded-xl border border-border/50 bg-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-foreground">Contact Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">Support Email</label>
                <Input
                  value={contactContent.support_email}
                  onChange={(e) => setContactContent(prev => ({ ...prev, support_email: e.target.value }))}
                  placeholder="support@example.com"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">Office Location</label>
                <Input
                  value={contactContent.office_location}
                  onChange={(e) => setContactContent(prev => ({ ...prev, office_location: e.target.value }))}
                  placeholder="San Francisco, CA"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">Business Hours</label>
                <Input
                  value={contactContent.business_hours}
                  onChange={(e) => setContactContent(prev => ({ ...prev, business_hours: e.target.value }))}
                  placeholder="Mon-Fri, 9AM-6PM PST"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">Live Chat Text</label>
                <Input
                  value={contactContent.live_chat_text}
                  onChange={(e) => setContactContent(prev => ({ ...prev, live_chat_text: e.target.value }))}
                  placeholder="For Pro and Enterprise users"
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <Button onClick={handleSave} disabled={saving} className="gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Pages Settings
      </Button>
    </div>
  );
};

export default PagesSettings;
