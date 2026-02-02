import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { usePresentations } from '@/hooks/usePresentations';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Button } from '@/components/ui/button';
import { Plus, Presentation, Loader2 } from 'lucide-react';
import { getTemplate } from '@/lib/templates';
import { QuotaCard } from '@/components/dashboard/QuotaCard';
import { DashboardToolbar, SortOption, ViewMode } from '@/components/dashboard/DashboardToolbar';
import { PresentationCard } from '@/components/dashboard/PresentationCard';
import { PresentationListItem } from '@/components/dashboard/PresentationListItem';
import { BulkActionBar } from '@/components/dashboard/BulkActionBar';
import { PresentationLoadingOverlay } from '@/components/dashboard/PresentationLoadingOverlay';
import { PageLoader } from '@/components/ui/PageLoader';
import { useQuota } from '@/hooks/useQuota';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from '@/components/layout/AppHeader';
import UpgradePaywallModal from '@/components/UpgradePaywallModal';
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog';
import SEOHead from '@/components/SEOHead';

const Dashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { presentations, loading, deletePresentation, deletePresentations } = usePresentations();
  const { settings: siteSettings } = useSiteSettings();
  const { isAtLimit, forceRefresh } = useQuota();
  const { checkSubscription } = useSubscription();
  const { toast } = useToast();
  
  // UI State
  const [checkingSubscription, setCheckingSubscription] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [deletePresentationId, setDeletePresentationId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [loadingAction, setLoadingAction] = useState<'download' | 'present' | null>(null);

  // Toolbar state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTemplate, setFilterTemplate] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const isSelecting = selectedIds.size > 0;

  // Filter and sort presentations
  const filteredPresentations = useMemo(() => {
    let result = [...presentations];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(query)
      );
    }

    // Template filter
    if (filterTemplate) {
      result = result.filter(p => p.template_id === filterTemplate);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'updated':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        case 'created':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return result;
  }, [presentations, searchQuery, filterTemplate, sortBy]);

  // Handlers
  const handleDeleteClick = (id: string) => {
    setDeletePresentationId(id);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (deletePresentationId) {
      deletePresentation(deletePresentationId);
      setShowDeleteDialog(false);
      setDeletePresentationId(null);
      selectedIds.delete(deletePresentationId);
      setSelectedIds(new Set(selectedIds));
    }
  };

  const handleBulkDelete = () => {
    setShowBulkDeleteDialog(true);
  };

  const handleConfirmBulkDelete = () => {
    deletePresentations(Array.from(selectedIds));
    setShowBulkDeleteDialog(false);
    setSelectedIds(new Set());
  };

  const handleNewPresentation = () => {
    if (isAtLimit) {
      setShowPaywall(true);
      return;
    }
    navigate('/create');
  };

  const handleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleView = (id: string) => {
    setLoadingAction('present');
    navigate(`/editor?id=${id}&mode=present`);
  };

  const handleEdit = (id: string) => {
    navigate(`/editor?id=${id}`);
  };

  const handleBulkDownloadPDF = () => {
    const firstId = Array.from(selectedIds)[0];
    if (firstId) {
      setLoadingAction('download');
      navigate(`/editor?id=${firstId}&download=pdf`);
    }
  };

  const handleBulkDownloadPPTX = () => {
    const firstId = Array.from(selectedIds)[0];
    if (firstId) {
      setLoadingAction('download');
      navigate(`/editor?id=${firstId}&download=pptx`);
    }
  };

  const handleDownloadPDF = (id: string) => {
    setLoadingAction('download');
    navigate(`/editor?id=${id}&download=pdf`);
  };

  const handleDownloadPPTX = (id: string) => {
    setLoadingAction('download');
    navigate(`/editor?id=${id}&download=pptx`);
  };

  // Handle checkout success with improved retry logic
  useEffect(() => {
    const checkoutStatus = searchParams.get('checkout');
    if (checkoutStatus === 'success') {
      setCheckingSubscription(true);
      toast({
        title: 'Processing subscription...',
        description: 'Please wait while we verify your payment.',
      });

      // Start checking subscription and quota with retries
      const verifySubscription = async () => {
        await checkSubscription();
        await forceRefresh(6, 2000); // 6 retries, 2 seconds apart
        
        toast({
          title: 'Subscription activated!',
          description: 'Your plan has been upgraded. Enjoy your new features!',
        });
        setCheckingSubscription(false);
      };

      verifySubscription();
      setSearchParams({});
    }
  }, [searchParams, setSearchParams, toast, checkSubscription, forceRefresh]);

  // Show full page loader while initial data loads
  if (loading && presentations.length === 0) {
    return <PageLoader variant="dashboard" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={`My Presentations - ${siteSettings.app_name}`}
        description="Manage your AI-generated presentations. View, edit, and export your slides."
        noIndex={true}
      />
      {/* Loading overlay for download/present actions */}
      <PresentationLoadingOverlay isVisible={loadingAction !== null} action={loadingAction} />
      <AppHeader />

      {/* Subscription verification overlay */}
      {checkingSubscription && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-card border border-border rounded-2xl p-8 text-center max-w-md mx-4 shadow-elevated">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary-foreground" />
              </div>
            </div>
            <h3 className="font-display text-xl font-semibold mb-2">Activating your subscription</h3>
            <p className="text-muted-foreground">
              This may take a moment while we verify your payment with Stripe...
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Quota Card */}
        <div className="mb-8">
          <QuotaCard />
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              My Presentations
            </h1>
            <p className="text-muted-foreground">
              Create and manage your AI-generated presentations
            </p>
          </div>

          <Button 
            variant="gradient" 
            size="lg" 
            disabled={isAtLimit} 
            onClick={handleNewPresentation}
            className="w-full sm:w-auto"
          >
            <Plus className="w-5 h-5" />
            New Presentation
          </Button>
        </div>

        {/* Toolbar */}
        {presentations.length > 0 && (
          <DashboardToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterTemplate={filterTemplate}
            onFilterChange={setFilterTemplate}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            selectedCount={selectedIds.size}
            onClearSelection={handleClearSelection}
          />
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="relative aspect-video rounded-xl bg-muted/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-shimmer" />
              </div>
            ))}
          </div>
        ) : presentations.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6">
              <Presentation className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              No presentations yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Create your first AI-powered presentation
            </p>
            <Button variant="gradient" onClick={handleNewPresentation} disabled={isAtLimit}>
              <Plus className="w-5 h-5" />
              Create Presentation
            </Button>
          </div>
        ) : filteredPresentations.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">
              No presentations match your search
            </p>
            <Button 
              variant="ghost" 
              className="mt-4"
              onClick={() => {
                setSearchQuery('');
                setFilterTemplate(null);
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {filteredPresentations.map(presentation => {
              const template = getTemplate(presentation.template_id);
              const slidesData = presentation.slides_data as any[] || [];
              const slideCount = slidesData.length;
              const firstSlide = slidesData.length > 0 ? slidesData[0] : null;
              
              return (
                <PresentationCard
                  key={presentation.id}
                  id={presentation.id}
                  title={presentation.title}
                  slideCount={slideCount}
                  updatedAt={presentation.updated_at}
                  template={template}
                  firstSlide={firstSlide}
                  isSelected={selectedIds.has(presentation.id)}
                  isSelecting={isSelecting}
                  onSelect={handleSelect}
                  onView={() => handleView(presentation.id)}
                  onEdit={() => handleEdit(presentation.id)}
                  onDownloadPDF={() => handleDownloadPDF(presentation.id)}
                  onDownloadPPTX={() => handleDownloadPPTX(presentation.id)}
                  onDelete={() => handleDeleteClick(presentation.id)}
                />
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredPresentations.map(presentation => {
              const template = getTemplate(presentation.template_id);
              const slideCount = presentation.slides_data?.length || 0;
              
              return (
                <PresentationListItem
                  key={presentation.id}
                  id={presentation.id}
                  title={presentation.title}
                  slideCount={slideCount}
                  updatedAt={presentation.updated_at}
                  createdAt={presentation.created_at}
                  template={template}
                  isSelected={selectedIds.has(presentation.id)}
                  isSelecting={isSelecting}
                  onSelect={handleSelect}
                  onView={() => handleView(presentation.id)}
                  onEdit={() => handleEdit(presentation.id)}
                  onDownloadPDF={() => handleDownloadPDF(presentation.id)}
                  onDownloadPPTX={() => handleDownloadPPTX(presentation.id)}
                  onDelete={() => handleDeleteClick(presentation.id)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={handleClearSelection}
        onBulkDelete={handleBulkDelete}
        onBulkDownloadPDF={handleBulkDownloadPDF}
        onBulkDownloadPPTX={handleBulkDownloadPPTX}
      />

      {/* Upgrade Paywall Modal */}
      <UpgradePaywallModal
        open={showPaywall}
        onOpenChange={setShowPaywall}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Presentation?"
        description="This presentation and all its slides will be permanently deleted. This action cannot be undone."
      />

      {/* Bulk Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
        onConfirm={handleConfirmBulkDelete}
        title={`Delete ${selectedIds.size} Presentation${selectedIds.size > 1 ? 's' : ''}?`}
        description={`${selectedIds.size} presentation${selectedIds.size > 1 ? 's' : ''} and all their slides will be permanently deleted. This action cannot be undone.`}
      />
    </div>
  );
};

export default Dashboard;