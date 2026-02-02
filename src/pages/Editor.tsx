import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePresentationWizard } from "@/contexts/PresentationWizardContext";
import { useAuth } from "@/hooks/useAuth";
import { usePresentations } from "@/hooks/usePresentations";
import { useExport } from "@/hooks/useExport";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SlideRenderer from "@/components/generator/SlideRenderer";
import EditableSlideRenderer from "@/components/generator/EditableSlideRenderer";
import PresentationMode from "@/components/generator/PresentationMode";
import ImageSearch from "@/components/generator/ImageSearch";
import { AppHeader } from "@/components/layout/AppHeader";
import MobileTabBar from "@/components/editor/MobileTabBar";
import ThumbnailsDrawer from "@/components/editor/ThumbnailsDrawer";
import SettingsSheet from "@/components/editor/SettingsSheet";
import { PageLoader } from "@/components/ui/PageLoader";
import { Slide } from "@/types/slides";
import { slideTemplates } from "@/lib/templates";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import {
  Presentation, Save, Play, Plus, Trash2, Copy, Loader2, FileDown, FileText,
  ChevronLeft, ChevronRight, Check, Image, X, Palette, ChevronDown, CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const slideTypes = [
  { value: 'title', label: 'Title Slide' },
  { value: 'content', label: 'Content' },
  { value: 'two-column', label: 'Two Column' },
  { value: 'image', label: 'Image' },
  { value: 'quote', label: 'Quote' },
  { value: 'closing', label: 'Closing' },
];

const Editor = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { presentations, savePresentation, loading: presentationsLoading } = usePresentations();

  const {
    prompt, settings, selectedTemplate, setSelectedTemplate, slides, setSlides,
    updateSlide, presentationId, setPresentationId, presentationTitle, setPresentationTitle, setSettings,
  } = usePresentationWizard();

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');
  const [showImageSearch, setShowImageSearch] = useState(false);
  const [templatePopoverOpen, setTemplatePopoverOpen] = useState(false);
  const [isLoadingPresentation, setIsLoadingPresentation] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);
  const [pptxExportMode, setPptxExportMode] = useState<'hybrid' | 'pixel' | 'native'>('hybrid');
  
  // Mobile state
  const [mobileActiveTab, setMobileActiveTab] = useState<"slides" | "edit" | "settings">("edit");
  const [showThumbnailsDrawer, setShowThumbnailsDrawer] = useState(false);
  
  // Delete confirmation state
  const [deleteSlideIndex, setDeleteSlideIndex] = useState<number | null>(null);
  const [showDeleteSlideDialog, setShowDeleteSlideDialog] = useState(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);
  
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedRef = useRef<string>('');
  const hasLoadedFromUrl = useRef(false);

  const { exportPDF, exportPPTX, exportPPTXEditable, exportPPTXHybrid, isExporting, exportProgress } = useExport({
    slides, templateId: selectedTemplate, aspectRatio: settings.aspectRatio, title: presentationTitle || 'presentation',
  });

  // Handle mobile tab changes
  useEffect(() => {
    if (mobileActiveTab === "slides") setShowThumbnailsDrawer(true);
    else if (mobileActiveTab === "settings") setShowSettingsSheet(true);
  }, [mobileActiveTab]);

  useEffect(() => {
    if (!showThumbnailsDrawer && mobileActiveTab === "slides") setMobileActiveTab("edit");
    if (!showSettingsSheet && mobileActiveTab === "settings") setMobileActiveTab("edit");
  }, [showThumbnailsDrawer, showSettingsSheet]);

  useEffect(() => {
    if (!isExporting && exportProgress === 100 && showDownloadModal) {
      setExportComplete(true);
      const timer = setTimeout(() => { setShowDownloadModal(false); setExportComplete(false); }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isExporting, exportProgress, showDownloadModal]);

  const urlPresentationId = searchParams.get('id');
  const urlPresentMode = searchParams.get('mode') === 'present';
  const urlDownloadType = searchParams.get('download');

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    if (urlPresentationId && !hasLoadedFromUrl.current && !presentationsLoading) {
      const presentation = presentations.find(p => p.id === urlPresentationId);
      if (presentation) {
        setIsLoadingPresentation(true);
        setSlides(presentation.slides_data);
        setSelectedTemplate(presentation.template_id);
        setPresentationId(presentation.id);
        setPresentationTitle(presentation.title);
        if (presentation.settings) setSettings(presentation.settings);
        hasLoadedFromUrl.current = true;
        lastSavedRef.current = JSON.stringify({ slides: presentation.slides_data, presentationTitle: presentation.title, selectedTemplate: presentation.template_id });
        setIsLoadingPresentation(false);
        // Auto-start presentation mode if mode=present in URL
        if (urlPresentMode) {
          setTimeout(() => setIsPresentationMode(true), 100);
        }
        // Auto-trigger download if download param is present
        if (urlDownloadType === 'pdf' || urlDownloadType === 'pptx') {
          setTimeout(() => setShowDownloadModal(true), 300);
        }
      } else if (!presentationsLoading) {
        toast({ title: "Presentation not found", variant: "destructive" });
        navigate('/dashboard');
      }
    }
    if (!urlPresentationId && slides.length === 0) navigate('/create');
  }, [user, slides, navigate, urlPresentationId, presentations, presentationsLoading, urlPresentMode, urlDownloadType]);

  const performAutoSave = useCallback(async () => {
    if (!user || slides.length === 0) return;
    const currentState = JSON.stringify({ slides, presentationTitle, selectedTemplate });
    if (currentState === lastSavedRef.current) return;
    setAutoSaveStatus('saving');
    try {
      const title = presentationTitle || prompt.slice(0, 50).trim() || 'Untitled Presentation';
      // Pass silent=true for auto-save to avoid toast spam
      const result = await savePresentation(title, slides, selectedTemplate, prompt, settings, presentationId || undefined, true);
      if (result) { setPresentationId(result.id); setPresentationTitle(title); lastSavedRef.current = currentState; setAutoSaveStatus('saved'); setTimeout(() => setAutoSaveStatus('idle'), 2000); }
    } catch { setAutoSaveStatus('idle'); }
  }, [user, slides, presentationTitle, selectedTemplate, prompt, settings, presentationId, savePresentation]);

  useEffect(() => {
    if (!user || slides.length === 0) return;
    if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    autoSaveTimeoutRef.current = setTimeout(() => performAutoSave(), 3000);
    return () => { if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current); };
  }, [slides, presentationTitle, selectedTemplate, performAutoSave]);

  const handleSave = async () => {
    if (!user || slides.length === 0) return;
    setIsSaving(true);
    try {
      const title = presentationTitle || prompt.slice(0, 50).trim() || 'Untitled Presentation';
      const result = await savePresentation(title, slides, selectedTemplate, prompt, settings, presentationId || undefined);
      if (result) { setPresentationId(result.id); setPresentationTitle(title); lastSavedRef.current = JSON.stringify({ slides, presentationTitle: title, selectedTemplate }); toast({ title: "Saved!" }); }
    } catch { toast({ title: "Save failed", variant: "destructive" }); }
    finally { setIsSaving(false); }
  };

  const handleSlideUpdate = (updates: Partial<Slide>) => updateSlide(currentSlideIndex, updates);
  const handleAddSlide = () => {
    const newSlide: Slide = { id: `slide-${Date.now()}`, type: 'content', title: 'New Slide', content: ['Add your content here'] };
    setSlides([...slides.slice(0, currentSlideIndex + 1), newSlide, ...slides.slice(currentSlideIndex + 1)]);
    setCurrentSlideIndex(currentSlideIndex + 1);
  };
  const handleDeleteSlide = (index: number) => { if (slides.length <= 1) return; setSlides(slides.filter((_, i) => i !== index)); if (currentSlideIndex >= slides.length - 1) setCurrentSlideIndex(slides.length - 2); };
  const handleDeleteSlideClick = (index: number) => { setDeleteSlideIndex(index); setShowDeleteSlideDialog(true); };
  const handleConfirmDeleteSlide = () => { if (deleteSlideIndex !== null) { handleDeleteSlide(deleteSlideIndex); setShowDeleteSlideDialog(false); setDeleteSlideIndex(null); } };
  const handleDuplicateSlide = (index: number) => { const dup: Slide = { ...slides[index], id: `slide-${Date.now()}` }; setSlides([...slides.slice(0, index + 1), dup, ...slides.slice(index + 1)]); setCurrentSlideIndex(index + 1); };
  const handlePrevSlide = () => { if (currentSlideIndex > 0) setCurrentSlideIndex(currentSlideIndex - 1); };
  const handleNextSlide = () => { if (currentSlideIndex < slides.length - 1) setCurrentSlideIndex(currentSlideIndex + 1); };
  const handleTemplateSelect = (templateId: string) => { setSelectedTemplate(templateId); setTemplatePopoverOpen(false); };
  const handleImageSelect = (imageUrl: string) => { handleSlideUpdate({ imageUrl }); setShowImageSearch(false); };

  const currentTemplate = slideTemplates.find(t => t.id === selectedTemplate) || slideTemplates[0];

  if (isLoadingPresentation || (urlPresentationId && !hasLoadedFromUrl.current && presentationsLoading)) {
    return <PageLoader variant="editor" />;
  }
  if (!user || slides.length === 0) return null;

  const currentSlide = slides[currentSlideIndex];
  const updateContent = (index: number, value: string) => { const nc = [...(currentSlide.content || [])]; nc[index] = value; handleSlideUpdate({ content: nc }); };
  const addContentItem = () => handleSlideUpdate({ content: [...(currentSlide.content || []), ''] });
  const removeContentItem = (index: number) => handleSlideUpdate({ content: (currentSlide.content || []).filter((_, i) => i !== index) });
  const updateColumn = (col: 'leftColumn' | 'rightColumn', index: number, value: string) => { const nc = [...(currentSlide[col] || [])]; nc[index] = value; handleSlideUpdate({ [col]: nc }); };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <AppHeader showBack backTo="/dashboard" backLabel="Dashboard" />

      {/* Secondary toolbar */}
      <div className="h-12 sm:h-14 border-b border-border/40 bg-background/80 backdrop-blur-xl flex items-center justify-between px-2 sm:px-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <Presentation className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
          <Input value={presentationTitle} onChange={(e) => setPresentationTitle(e.target.value)} placeholder="Untitled" className="w-full max-w-[140px] sm:max-w-[200px] md:max-w-[280px] h-7 sm:h-8 border-none bg-transparent font-medium text-sm" />
          {autoSaveStatus !== 'idle' && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
              {autoSaveStatus === 'saving' && <><Loader2 className="w-3 h-3 animate-spin" /><span>Saving...</span></>}
              {autoSaveStatus === 'saved' && <><Check className="w-3 h-3 text-green-500" /><span className="text-green-500">Saved</span></>}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="text-xs text-muted-foreground hidden sm:inline mr-2">{slides.length} slides</span>
          <Button variant="outline" size="sm" onClick={() => setShowDownloadModal(true)} className="h-8 px-2 sm:px-3">
            <FileDown className="w-4 h-4" /><span className="hidden sm:inline ml-2">Download</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving} className="h-8 px-2 sm:px-3">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}<span className="hidden sm:inline ml-2">Save</span>
          </Button>
          <Button size="sm" onClick={() => setIsPresentationMode(true)} className="h-8 px-2 sm:px-3">
            <Play className="w-4 h-4" /><span className="hidden sm:inline ml-2">Present</span>
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop: Thumbnails sidebar */}
        <ScrollArea className="hidden md:block w-52 border-r border-border bg-muted/30 shrink-0">
          <div ref={thumbnailsRef} className="p-3 space-y-3">
            {slides.map((slide, index) => (
              <div key={slide.id} className={cn("relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all", index === currentSlideIndex ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-primary/50")} onClick={() => setCurrentSlideIndex(index)}>
                <div className="relative w-full aspect-video bg-card rounded overflow-hidden">
                  <div className="absolute inset-0" style={{ transform: 'scale(0.15)', transformOrigin: 'top left', width: `${100/0.15}%`, height: `${100/0.15}%` }}>
                    <SlideRenderer slide={slide} templateId={selectedTemplate} aspectRatio={settings.aspectRatio} />
                  </div>
                </div>
                <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-background/80 rounded text-xs font-medium">{index + 1}</div>
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="secondary" size="icon" className="h-5 w-5" onClick={(e) => { e.stopPropagation(); handleDuplicateSlide(index); }}><Copy className="w-2.5 h-2.5" /></Button>
                  {slides.length > 1 && <Button variant="destructive" size="icon" className="h-5 w-5" onClick={(e) => { e.stopPropagation(); handleDeleteSlideClick(index); }}><Trash2 className="w-2.5 h-2.5" /></Button>}
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full h-16 border-dashed text-xs" onClick={handleAddSlide}><Plus className="w-3 h-3 mr-1" />Add</Button>
          </div>
        </ScrollArea>

        {/* Main preview area */}
        <div className="flex-1 flex flex-col bg-muted/50 overflow-hidden">
          <div className="flex-1 p-2 sm:p-4 flex items-center justify-center overflow-hidden">
            {currentSlide && (
              <div className="w-full max-w-4xl aspect-video shadow-xl sm:shadow-2xl rounded-lg overflow-hidden">
                <EditableSlideRenderer slide={currentSlide} templateId={selectedTemplate} aspectRatio={settings.aspectRatio} onUpdate={handleSlideUpdate} />
              </div>
            )}
          </div>
          {/* Bottom Navigation */}
          <div className="h-12 sm:h-14 border-t border-border bg-background flex items-center justify-between px-2 sm:px-4 shrink-0 mb-16 md:mb-0">
            <Button variant="outline" size="sm" onClick={handlePrevSlide} disabled={currentSlideIndex === 0} className="gap-1 sm:gap-2 h-8"><ChevronLeft className="w-4 h-4" /><span className="hidden sm:inline">Back</span></Button>
            <span className="text-xs sm:text-sm font-medium">{currentSlideIndex + 1} / {slides.length}</span>
            <Button variant="outline" size="sm" onClick={handleNextSlide} disabled={currentSlideIndex === slides.length - 1} className="gap-1 sm:gap-2 h-8"><span className="hidden sm:inline">Next</span><ChevronRight className="w-4 h-4" /></Button>
          </div>
        </div>

        {/* Desktop: Settings sidebar */}
        <ScrollArea className="hidden md:block w-72 border-l border-border bg-card">
          <div className="p-4 space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Template</Label>
              <Popover open={templatePopoverOpen} onOpenChange={setTemplatePopoverOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between h-auto py-2 px-3">
                    <div className="flex items-center gap-3"><div className="w-12 h-7 rounded border border-border overflow-hidden shrink-0" style={{ background: currentTemplate.preview }} /><div className="text-left"><div className="text-sm font-medium">{currentTemplate.name}</div></div></div>
                    <ChevronDown className="w-4 h-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                  <div className="p-4 border-b bg-muted/30"><div className="flex items-center gap-2"><Palette className="w-4 h-4 text-primary" /><span className="font-semibold text-sm">Choose Template</span></div></div>
                  <ScrollArea className="h-[380px]">
                    <div className="p-4 grid grid-cols-3 gap-3">
                      {slideTemplates.map((template) => (
                        <div key={template.id} className={cn("group relative cursor-pointer rounded-xl overflow-hidden border-2 transition-all hover:scale-105", selectedTemplate === template.id ? "border-primary ring-2 ring-primary/30" : "border-border/50 hover:border-primary/60")} onClick={() => handleTemplateSelect(template.id)}>
                          <div className="w-full aspect-[4/3]" style={{ background: template.preview }}>{selectedTemplate === template.id && <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center"><Check className="w-3 h-3 text-primary-foreground" /></div>}</div>
                          <div className="p-2 bg-background/80"><div className="text-xs font-medium truncate text-center">{template.name}</div></div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Slide Layout</Label>
              <Select value={currentSlide?.type || 'content'} onValueChange={(v) => handleSlideUpdate({ type: v as Slide['type'] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{slideTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Content</Label>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Title</Label><Input value={currentSlide?.title || ''} onChange={(e) => handleSlideUpdate({ title: e.target.value })} placeholder="Slide title" /></div>
              {(currentSlide?.type === 'title' || currentSlide?.type === 'closing') && <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Subtitle</Label><Input value={currentSlide?.subtitle || ''} onChange={(e) => handleSlideUpdate({ subtitle: e.target.value })} placeholder="Subtitle" /></div>}
              {currentSlide?.type === 'content' && <div className="space-y-2"><Label className="text-xs text-muted-foreground">Bullet Points</Label>{(currentSlide?.content || []).map((item, i) => <div key={i} className="flex gap-1.5"><Input value={item} onChange={(e) => updateContent(i, e.target.value)} className="flex-1" /><Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => removeContentItem(i)}><X className="w-3 h-3" /></Button></div>)}<Button variant="outline" size="sm" onClick={addContentItem} className="w-full"><Plus className="w-3 h-3 mr-1" />Add Point</Button></div>}
            </div>
            {(currentSlide?.type === 'image' || currentSlide?.type === 'content') && <div className="space-y-3"><Label className="text-sm font-semibold">Image</Label>{currentSlide?.imageUrl ? <div className="relative"><img src={currentSlide.imageUrl} alt="" className="w-full aspect-video object-cover rounded-lg" /><Button variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => handleSlideUpdate({ imageUrl: undefined })}><X className="w-3 h-3" /></Button></div> : <Button variant="outline" className="w-full gap-2" onClick={() => setShowImageSearch(true)}><Image className="w-4 h-4" />Add Image</Button>}</div>}
          </div>
        </ScrollArea>
      </div>

      {/* Mobile Tab Bar */}
      <MobileTabBar activeTab={mobileActiveTab} onTabChange={setMobileActiveTab} />

      {/* Mobile Drawers */}
      <ThumbnailsDrawer open={showThumbnailsDrawer} onOpenChange={setShowThumbnailsDrawer} slides={slides} currentSlideIndex={currentSlideIndex} selectedTemplate={selectedTemplate} aspectRatio={settings.aspectRatio} onSlideSelect={setCurrentSlideIndex} onAddSlide={handleAddSlide} onDuplicateSlide={handleDuplicateSlide} onDeleteSlide={handleDeleteSlide} />
      <SettingsSheet open={showSettingsSheet} onOpenChange={setShowSettingsSheet} currentSlide={currentSlide} selectedTemplate={selectedTemplate} onSlideUpdate={handleSlideUpdate} onTemplateSelect={handleTemplateSelect} onOpenImageSearch={() => setShowImageSearch(true)} />

      {/* Image Search Modal */}
      {showImageSearch && <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"><div className="bg-card border rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden"><div className="p-4 border-b flex items-center justify-between"><h3 className="font-semibold">Search Images</h3><Button variant="ghost" size="icon" onClick={() => setShowImageSearch(false)}><X className="w-4 h-4" /></Button></div><div className="p-4 overflow-auto max-h-[calc(80vh-60px)]"><ImageSearch onSelect={handleImageSelect} /></div></div></div>}

      {/* Download Modal */}
      <Dialog open={showDownloadModal} onOpenChange={(o) => { if (!isExporting) { setShowDownloadModal(o); setExportComplete(false); } }}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle className="flex items-center gap-2"><FileDown className="w-5 h-5 text-primary" />Download</DialogTitle></DialogHeader>
          {exportComplete ? <div className="py-8 text-center"><div className="w-16 h-16 mx-auto bg-green-500/10 rounded-full flex items-center justify-center"><CheckCircle2 className="w-8 h-8 text-green-500" /></div><p className="font-semibold text-lg mt-4">Done!</p></div>
          : isExporting ? <div className="py-8 space-y-6"><div className="text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" /><p className="font-medium mt-2">Generating...</p></div><Progress value={exportProgress} className="h-3" /><p className="text-center text-sm font-medium">{exportProgress}%</p></div>
          : <div className="py-4 space-y-5">
              <div className="space-y-3"><Label className="text-xs text-muted-foreground">PowerPoint Mode</Label><div className="grid grid-cols-3 gap-2">{['hybrid', 'pixel', 'native'].map((m) => <button key={m} onClick={() => setPptxExportMode(m as any)} className={cn("p-3 rounded-lg border-2 text-center transition-all", pptxExportMode === m ? "border-primary bg-primary/10" : "border-border hover:border-primary/50")}><div className="text-xs font-medium capitalize">{m}</div></button>)}</div></div>
              <div className="grid grid-cols-2 gap-4"><Button variant="outline" className="h-24 flex-col gap-2" onClick={exportPDF}><FileText className="w-6 h-6 text-red-500" /><span>PDF</span></Button><Button variant="outline" className="h-24 flex-col gap-2" onClick={pptxExportMode === 'hybrid' ? exportPPTXHybrid : pptxExportMode === 'native' ? exportPPTXEditable : exportPPTX}><Presentation className="w-6 h-6 text-orange-500" /><span>PPTX</span></Button></div>
            </div>}
        </DialogContent>
      </Dialog>

      {isPresentationMode && <PresentationMode slides={slides} templateId={selectedTemplate} aspectRatio={settings.aspectRatio} onClose={() => setIsPresentationMode(false)} />}

      {/* Delete Slide Confirmation */}
      <DeleteConfirmDialog
        open={showDeleteSlideDialog}
        onOpenChange={setShowDeleteSlideDialog}
        onConfirm={handleConfirmDeleteSlide}
        title="Delete Slide?"
        description="This slide will be removed from your presentation. This action cannot be undone."
      />
    </div>
  );
};

export default Editor;
