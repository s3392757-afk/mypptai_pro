import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Slide, GeneratorSettings } from '@/types/slides';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface Presentation {
  id: string;
  title: string;
  prompt: string | null;
  template_id: string;
  slides_data: Slide[];
  settings: GeneratorSettings | null;
  created_at: string;
  updated_at: string;
}

export const usePresentations = () => {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchPresentations = async () => {
    if (!user) {
      setPresentations([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('presentations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      
      setPresentations((data || []).map(d => ({
        ...d,
        slides_data: d.slides_data as unknown as Slide[],
        settings: d.settings as unknown as GeneratorSettings | null,
      })));
    } catch (error) {
      console.error('Error fetching presentations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPresentations();
  }, [user]);

  const savePresentation = async (
    title: string,
    slides: Slide[],
    templateId: string,
    prompt?: string,
    settings?: GeneratorSettings,
    existingId?: string,
    silent?: boolean
  ) => {
    if (!user) {
      toast({
        title: 'Not logged in',
        description: 'Please log in to save your presentation.',
        variant: 'destructive',
      });
      return null;
    }

    try {
      if (existingId) {
        const { data, error } = await supabase
          .from('presentations')
          .update({
            title,
            slides_data: slides as any,
            template_id: templateId,
            prompt,
            settings: settings as any,
          })
          .eq('id', existingId)
          .select()
          .single();

        if (error) throw error;

        const updated = {
          ...data,
          slides_data: data.slides_data as unknown as Slide[],
          settings: data.settings as unknown as GeneratorSettings | null,
        };

        setPresentations(prev => 
          prev.map(p => p.id === existingId ? updated : p)
        );

        // Only show toast if not silent (for auto-save)
        if (!silent) {
          toast({
            title: 'Presentation saved',
            description: 'Your changes have been saved.',
          });
        }

        return updated;
      } else {
        const { data, error } = await supabase
          .from('presentations')
          .insert({
            user_id: user.id,
            title,
            slides_data: slides as any,
            template_id: templateId,
            prompt,
            settings: settings as any,
          })
          .select()
          .single();

        if (error) throw error;

        const created = {
          ...data,
          slides_data: data.slides_data as unknown as Slide[],
          settings: data.settings as unknown as GeneratorSettings | null,
        };

        setPresentations(prev => [created, ...prev]);

        toast({
          title: 'Presentation saved',
          description: 'Your presentation has been saved to your library.',
        });

        return created;
      }
    } catch (error) {
      console.error('Error saving presentation:', error);
      toast({
        title: 'Save failed',
        description: 'Failed to save presentation. Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  };

  const deletePresentation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('presentations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setPresentations(prev => prev.filter(p => p.id !== id));

      toast({
        title: 'Presentation deleted',
        description: 'The presentation has been removed.',
      });
    } catch (error) {
      console.error('Error deleting presentation:', error);
      toast({
        title: 'Delete failed',
        description: 'Failed to delete presentation. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const duplicatePresentation = async (id: string) => {
    if (!user) {
      toast({
        title: 'Not logged in',
        description: 'Please log in to duplicate presentations.',
        variant: 'destructive',
      });
      return null;
    }

    try {
      const original = presentations.find(p => p.id === id);
      if (!original) {
        toast({
          title: 'Not found',
          description: 'Could not find the presentation to duplicate.',
          variant: 'destructive',
        });
        return null;
      }

      const { data, error } = await supabase
        .from('presentations')
        .insert({
          user_id: user.id,
          title: `${original.title} (Copy)`,
          slides_data: original.slides_data as any,
          template_id: original.template_id,
          prompt: original.prompt,
          settings: original.settings as any,
        })
        .select()
        .single();

      if (error) throw error;

      const created = {
        ...data,
        slides_data: data.slides_data as unknown as Slide[],
        settings: data.settings as unknown as GeneratorSettings | null,
      };

      setPresentations(prev => [created, ...prev]);

      toast({
        title: 'Presentation duplicated',
        description: 'A copy has been created.',
      });

      return created;
    } catch (error) {
      console.error('Error duplicating presentation:', error);
      toast({
        title: 'Duplicate failed',
        description: 'Failed to duplicate presentation. Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  };

  const deletePresentations = async (ids: string[]) => {
    try {
      const { error } = await supabase
        .from('presentations')
        .delete()
        .in('id', ids);

      if (error) throw error;

      setPresentations(prev => prev.filter(p => !ids.includes(p.id)));

      toast({
        title: 'Presentations deleted',
        description: `${ids.length} presentation(s) have been removed.`,
      });
    } catch (error) {
      console.error('Error deleting presentations:', error);
      toast({
        title: 'Delete failed',
        description: 'Failed to delete presentations. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return {
    presentations,
    loading,
    savePresentation,
    deletePresentation,
    deletePresentations,
    duplicatePresentation,
    refetch: fetchPresentations,
  };
};
