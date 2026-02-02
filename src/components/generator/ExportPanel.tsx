import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileImage, Share2, Undo2, Redo2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Slide } from "@/types/slides";
import { getTemplate } from "@/lib/templates";

interface ExportPanelProps {
  slideCount: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  slides: Slide[];
  templateId: string;
  aspectRatio: '16:9' | '4:3' | '1:1';
}

const ExportPanel = ({ 
  slideCount, 
  canUndo, 
  canRedo, 
  onUndo, 
  onRedo,
  slides,
  templateId,
  aspectRatio
}: ExportPanelProps) => {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExportPDF = async () => {
    if (slides.length === 0) return;

    setIsExporting(true);
    setExportProgress(0);

    toast({
      title: "Export Started",
      description: "Generating PDF... This may take a moment.",
    });

    try {
      const template = getTemplate(templateId);
      
      // PDF dimensions based on aspect ratio
      const dimensions = {
        '16:9': { width: 1920, height: 1080 },
        '4:3': { width: 1600, height: 1200 },
        '1:1': { width: 1080, height: 1080 },
      };

      const { width, height } = dimensions[aspectRatio];
      const orientation = aspectRatio === '1:1' ? 'portrait' as const : 'landscape' as const;
      
      const pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [width, height],
      });

      // Create a hidden container for rendering slides
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      document.body.appendChild(container);

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        setExportProgress(Math.round(((i + 1) / slides.length) * 100));

        // Render slide content
        container.innerHTML = renderSlideHTML(slide, template, width, height);

        // Wait for rendering
        await new Promise(resolve => setTimeout(resolve, 150));

        // Capture as canvas
        const canvas = await html2canvas(container, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          width,
          height,
        });

        // Add page (except for first slide)
        if (i > 0) {
          pdf.addPage([width, height], orientation);
        }

        // Add image to PDF
        const imgData = canvas.toDataURL('image/png', 1.0);
        pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      }

      // Clean up
      document.body.removeChild(container);

      // Download PDF
      const blob = pdf.output('blob');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'presentation.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "PDF Ready",
        description: `Successfully exported ${slideCount} slides to PDF.`,
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const renderSlideHTML = (
    slide: Slide, 
    template: ReturnType<typeof getTemplate>,
    width: number,
    height: number
  ): string => {
    const baseStyles = `
      width: ${width}px;
      height: ${height}px;
      background: ${template.preview};
      display: flex;
      position: relative;
      overflow: hidden;
    `;

    switch (slide.type) {
      case 'title':
        return `
          <div style="${baseStyles} flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 80px;">
            <h1 style="font-size: 72px; font-weight: bold; color: ${template.colors.text}; font-family: ${template.font.heading}, sans-serif; margin-bottom: 24px; line-height: 1.2;">
              ${slide.title}
            </h1>
            ${slide.subtitle ? `<p style="font-size: 36px; color: ${template.colors.secondary}; font-family: ${template.font.body}, sans-serif; opacity: 0.8;">${slide.subtitle}</p>` : ''}
          </div>
        `;

      case 'content':
        return `
          <div style="${baseStyles} flex-direction: column; padding: 60px 80px;">
            <h2 style="font-size: 48px; font-weight: bold; color: ${template.colors.text}; font-family: ${template.font.heading}, sans-serif; margin-bottom: 40px;">
              ${slide.title}
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${(slide.content || []).map(item => `
                <li style="display: flex; align-items: flex-start; gap: 16px; font-size: 28px; color: ${template.colors.text}; font-family: ${template.font.body}, sans-serif; margin-bottom: 20px;">
                  <span style="width: 12px; height: 12px; border-radius: 50%; background: ${template.colors.primary}; flex-shrink: 0; margin-top: 10px;"></span>
                  ${item}
                </li>
              `).join('')}
            </ul>
          </div>
        `;

      case 'two-column':
        return `
          <div style="${baseStyles} flex-direction: column; padding: 60px 80px;">
            <h2 style="font-size: 48px; font-weight: bold; color: ${template.colors.text}; font-family: ${template.font.heading}, sans-serif; margin-bottom: 40px;">
              ${slide.title}
            </h2>
            <div style="display: flex; gap: 60px; flex: 1;">
              <div style="flex: 1;">
                ${(slide.leftColumn || []).map(item => `
                  <p style="display: flex; align-items: flex-start; gap: 12px; font-size: 24px; color: ${template.colors.text}; font-family: ${template.font.body}, sans-serif; margin-bottom: 16px;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${template.colors.primary}; flex-shrink: 0; margin-top: 8px;"></span>
                    ${item}
                  </p>
                `).join('')}
              </div>
              <div style="flex: 1;">
                ${(slide.rightColumn || []).map(item => `
                  <p style="display: flex; align-items: flex-start; gap: 12px; font-size: 24px; color: ${template.colors.text}; font-family: ${template.font.body}, sans-serif; margin-bottom: 16px;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${template.colors.secondary}; flex-shrink: 0; margin-top: 8px;"></span>
                    ${item}
                  </p>
                `).join('')}
              </div>
            </div>
          </div>
        `;

      case 'quote':
        return `
          <div style="${baseStyles} flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 120px;">
            <div style="font-size: 80px; color: ${template.colors.primary}; opacity: 0.5; margin-bottom: 30px;">"</div>
            <blockquote style="font-size: 36px; font-style: italic; color: ${template.colors.text}; font-family: ${template.font.body}, sans-serif; margin-bottom: 30px; line-height: 1.5;">
              ${slide.title}
            </blockquote>
            ${slide.quoteAuthor ? `<cite style="font-size: 24px; color: ${template.colors.secondary}; font-style: normal;">— ${slide.quoteAuthor}</cite>` : ''}
          </div>
        `;

      case 'closing':
        return `
          <div style="${baseStyles} flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 80px;">
            <h1 style="font-size: 64px; font-weight: bold; color: ${template.colors.text}; font-family: ${template.font.heading}, sans-serif; margin-bottom: 24px;">
              ${slide.title}
            </h1>
            ${slide.subtitle ? `<p style="font-size: 32px; color: ${template.colors.secondary}; font-family: ${template.font.body}, sans-serif; opacity: 0.8; margin-bottom: 40px;">${slide.subtitle}</p>` : ''}
            ${slide.content ? `
              <div>
                ${slide.content.map(item => `
                  <p style="font-size: 20px; color: ${template.colors.text}; font-family: ${template.font.body}, sans-serif; opacity: 0.7; margin-bottom: 8px;">${item}</p>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;

      case 'image':
        return `
          <div style="${baseStyles}">
            <div style="flex: 1; display: flex; flex-direction: column; padding: 60px;">
              <h2 style="font-size: 40px; font-weight: bold; color: ${template.colors.text}; font-family: ${template.font.heading}, sans-serif; margin-bottom: 30px;">
                ${slide.title}
              </h2>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${(slide.content || []).map(item => `
                  <li style="display: flex; align-items: flex-start; gap: 12px; font-size: 22px; color: ${template.colors.text}; font-family: ${template.font.body}, sans-serif; margin-bottom: 14px;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${template.colors.primary}; flex-shrink: 0; margin-top: 8px;"></span>
                    ${item}
                  </li>
                `).join('')}
              </ul>
            </div>
            <div style="width: 40%; background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center;">
              ${slide.imageUrl ? `<img src="${slide.imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" />` : '<p style="color: rgba(255,255,255,0.5);">Image</p>'}
            </div>
          </div>
        `;

      default:
        return `<div style="${baseStyles}"></div>`;
    }
  };

  const handleExportImages = () => {
    toast({
      title: "Exporting Images",
      description: "Generating PNG images for each slide...",
    });
  };

  const handleShare = () => {
    toast({
      title: "Share Link Copied",
      description: "The presentation link has been copied to your clipboard.",
    });
  };

  return (
    <div className="flex items-center gap-2 p-4 border-b border-border/30">
      {/* Undo/Redo */}
      <div className="flex items-center gap-1 mr-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onUndo}
          disabled={!canUndo}
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onRedo}
          disabled={!canRedo}
        >
          <Redo2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1" />

      {/* Export Options */}
      <Button variant="ghost" size="sm" onClick={handleExportImages}>
        <FileImage className="w-4 h-4 mr-2" />
        Images
      </Button>
      <Button variant="ghost" size="sm" onClick={handleShare}>
        <Share2 className="w-4 h-4 mr-2" />
        Share
      </Button>
      <Button 
        variant="gradient" 
        size="sm" 
        onClick={handleExportPDF}
        disabled={isExporting || slides.length === 0}
      >
        {isExporting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {exportProgress}%
          </>
        ) : (
          <>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </>
        )}
      </Button>
    </div>
  );
};

export default ExportPanel;
