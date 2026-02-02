import { Loader2, Download, Presentation } from "lucide-react";

interface PresentationLoadingOverlayProps {
  isVisible: boolean;
  action: 'download' | 'present' | null;
}

export const PresentationLoadingOverlay = ({ isVisible, action }: PresentationLoadingOverlayProps) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-background/95 backdrop-blur-sm flex items-center justify-center">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
            {action === 'present' ? (
              <Presentation className="w-10 h-10 text-primary-foreground" />
            ) : (
              <Download className="w-10 h-10 text-primary-foreground" />
            )}
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-lg font-medium text-foreground">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            {action === 'present' ? 'Preparing presentation...' : 'Preparing download...'}
          </div>
          <p className="text-sm text-muted-foreground">
            {action === 'present' 
              ? 'Loading your slides for presentation mode'
              : 'Getting your presentation ready for export'
            }
          </p>
        </div>
      </div>
    </div>
  );
};
