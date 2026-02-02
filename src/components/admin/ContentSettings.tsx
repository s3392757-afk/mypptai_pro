import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface Testimonial {
  name: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
}

interface FAQItem {
  question: string;
  answer: string;
}

const ContentSettings = () => {
  const { settings, loading, updateSetting } = useSiteSettings();
  const [saving, setSaving] = useState<string | null>(null);
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqItems, setFaqItems] = useState<FAQItem[]>([]);

  useEffect(() => {
    if (!loading && settings) {
      setTestimonials(settings.testimonials || []);
      setFaqItems(settings.faq || []);
    }
  }, [loading, settings]);

  const toggleItem = (id: string) => {
    setOpenItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Testimonials
  const addTestimonial = () => {
    setTestimonials(prev => [...prev, {
      name: '',
      role: '',
      company: '',
      avatar: '',
      content: '',
      rating: 5,
    }]);
  };

  const updateTestimonial = (index: number, field: keyof Testimonial, value: any) => {
    setTestimonials(prev => prev.map((t, i) => 
      i === index ? { ...t, [field]: value } : t
    ));
  };

  const removeTestimonial = (index: number) => {
    setTestimonials(prev => prev.filter((_, i) => i !== index));
  };

  const saveTestimonials = async () => {
    setSaving('testimonials');
    try {
      const result = await updateSetting('content', 'testimonials', testimonials);
      if (result.success) {
        invalidateSettingsCache();
        toast.success('Testimonials saved successfully');
      } else {
        toast.error('Failed to save testimonials');
      }
    } catch (error) {
      toast.error('Failed to save testimonials');
    } finally {
      setSaving(null);
    }
  };

  // FAQ
  const addFAQ = () => {
    setFaqItems(prev => [...prev, { question: '', answer: '' }]);
  };

  const updateFAQ = (index: number, field: keyof FAQItem, value: string) => {
    setFaqItems(prev => prev.map((f, i) => 
      i === index ? { ...f, [field]: value } : f
    ));
  };

  const removeFAQ = (index: number) => {
    setFaqItems(prev => prev.filter((_, i) => i !== index));
  };

  const saveFAQ = async () => {
    setSaving('faq');
    try {
      const result = await updateSetting('content', 'faq', faqItems);
      if (result.success) {
        invalidateSettingsCache();
        toast.success('FAQ saved successfully');
      } else {
        toast.error('Failed to save FAQ');
      }
    } catch (error) {
      toast.error('Failed to save FAQ');
    } finally {
      setSaving(null);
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
    <Tabs defaultValue="testimonials" className="space-y-6">
      <TabsList>
        <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
        <TabsTrigger value="faq">FAQ</TabsTrigger>
      </TabsList>

      <TabsContent value="testimonials" className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-foreground">Manage Testimonials</h3>
          <Button variant="outline" size="sm" onClick={addTestimonial}>
            <Plus className="w-4 h-4 mr-2" />
            Add Testimonial
          </Button>
        </div>

        <div className="space-y-3">
          {testimonials.map((testimonial, index) => (
            <Collapsible 
              key={index} 
              open={openItems[`testimonial-${index}`]}
              onOpenChange={() => toggleItem(`testimonial-${index}`)}
            >
              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-violet-400 flex items-center justify-center text-background font-bold text-sm">
                      {testimonial.avatar || '?'}
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-foreground">{testimonial.name || 'New Testimonial'}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.company || 'Company'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={(e) => { e.stopPropagation(); removeTestimonial(index); }}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                    {openItems[`testimonial-${index}`] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="p-4 pt-0 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-muted-foreground mb-2 block">Name</label>
                        <Input
                          value={testimonial.name}
                          onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground mb-2 block">Avatar (initials)</label>
                        <Input
                          value={testimonial.avatar}
                          onChange={(e) => updateTestimonial(index, 'avatar', e.target.value)}
                          placeholder="JD"
                          maxLength={2}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-muted-foreground mb-2 block">Role</label>
                        <Input
                          value={testimonial.role}
                          onChange={(e) => updateTestimonial(index, 'role', e.target.value)}
                          placeholder="CEO"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground mb-2 block">Company</label>
                        <Input
                          value={testimonial.company}
                          onChange={(e) => updateTestimonial(index, 'company', e.target.value)}
                          placeholder="TechCorp"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Testimonial</label>
                      <Textarea
                        value={testimonial.content}
                        onChange={(e) => updateTestimonial(index, 'content', e.target.value)}
                        placeholder="Their experience with your product..."
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Rating (1-5)</label>
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={testimonial.rating}
                        onChange={(e) => updateTestimonial(index, 'rating', parseInt(e.target.value) || 5)}
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </div>

        <Button onClick={saveTestimonials} disabled={saving === 'testimonials'} className="gap-2">
          {saving === 'testimonials' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Testimonials
        </Button>
      </TabsContent>

      <TabsContent value="faq" className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-foreground">Manage FAQ</h3>
          <Button variant="outline" size="sm" onClick={addFAQ}>
            <Plus className="w-4 h-4 mr-2" />
            Add Question
          </Button>
        </div>

        <div className="space-y-3">
          {faqItems.map((faq, index) => (
            <Collapsible 
              key={index} 
              open={openItems[`faq-${index}`]}
              onOpenChange={() => toggleItem(`faq-${index}`)}
            >
              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <p className="font-medium text-foreground text-left flex-1 mr-4">
                    {faq.question || 'New Question'}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={(e) => { e.stopPropagation(); removeFAQ(index); }}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                    {openItems[`faq-${index}`] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="p-4 pt-0 space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Question</label>
                      <Input
                        value={faq.question}
                        onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                        placeholder="How does your product work?"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Answer</label>
                      <Textarea
                        value={faq.answer}
                        onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                        placeholder="Detailed answer to the question..."
                        rows={4}
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </div>

        <Button onClick={saveFAQ} disabled={saving === 'faq'} className="gap-2">
          {saving === 'faq' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save FAQ
        </Button>
      </TabsContent>
    </Tabs>
  );
};

export default ContentSettings;
