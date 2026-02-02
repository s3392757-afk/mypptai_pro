import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import pptxgen from "pptxgenjs";
import { Slide, SlideTemplate } from "@/types/slides";
import { getTemplate } from "@/lib/templates";

interface UseExportProps {
  slides: Slide[];
  templateId: string;
  aspectRatio: '16:9' | '4:3' | '1:1';
  title?: string;
}

// Helper function to convert HSL to Hex
const hslToHex = (hslStr: string): string => {
  // Parse HSL string like "hsl(210, 100%, 50%)" or "hsl(0, 0%, 98%)"
  const match = hslStr.match(/hsl\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*\)/i);
  if (!match) {
    // If not HSL, check if it's already a hex color
    if (hslStr.startsWith('#')) {
      return hslStr.replace('#', '');
    }
    return 'FFFFFF'; // fallback
  }

  const h = parseInt(match[1]) / 360;
  const s = parseInt(match[2]) / 100;
  const l = parseInt(match[3]) / 100;

  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

// Extract middle color from gradient for solid background
const getMiddleGradientColor = (gradientStr: string): string => {
  const hslColors = gradientStr.match(/hsl\([^)]+\)/g) || [];
  
  if (hslColors.length === 0) {
    return 'FFFFFF';
  }
  
  if (hslColors.length === 1) {
    return hslToHex(hslColors[0]);
  }
  
  // Get the middle color for best representation
  const middleIndex = Math.floor(hslColors.length / 2);
  return hslToHex(hslColors[middleIndex]);
};

// Convert image URL to base64 for reliable PPTX embedding
const imageToBase64 = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

export const useExport = ({ slides, templateId, aspectRatio, title = 'presentation' }: UseExportProps) => {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Dimensions for export
  const dimensions = {
    '16:9': { width: 1280, height: 720 },
    '4:3': { width: 1200, height: 900 },
    '1:1': { width: 800, height: 800 },
  };

  // Render full slide HTML (with text) for PDF/image export
  const renderSlideHTML = (
    slide: Slide, 
    template: SlideTemplate,
    width: number,
    height: number
  ): string => {
    return renderSlideHTMLInternal(slide, template, width, height, false);
  };

  // Render background-only HTML (no text) for hybrid export
  const renderSlideBackgroundHTML = (
    slide: Slide, 
    template: SlideTemplate,
    width: number,
    height: number
  ): string => {
    return renderSlideHTMLInternal(slide, template, width, height, true);
  };

  // Internal renderer with option to exclude text
  const renderSlideHTMLInternal = (
    slide: Slide, 
    template: SlideTemplate,
    width: number,
    height: number,
    backgroundOnly: boolean
  ): string => {
    const fontStack = `${template.font.heading}, 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`;
    const bodyFontStack = `${template.font.body}, 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`;
    
    const baseStyles = `
      width: ${width}px;
      height: ${height}px;
      background: ${template.preview};
      display: flex;
      position: relative;
      overflow: hidden;
      font-family: ${bodyFontStack};
    `;

    // Background image overlay for Canva-like effect (same as preview components)
    const backgroundImageOverlay = slide.imageUrl && slide.type !== 'image' ? `
      <div style="position: absolute; inset: 0; z-index: 0;">
        <img src="${slide.imageUrl}" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.3;" crossorigin="anonymous" />
        <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.5), transparent);"></div>
      </div>
    ` : '';

    // For background-only mode, just render the background elements
    if (backgroundOnly) {
      // For image slide type, include the image container but no text
      if (slide.type === 'image') {
        return `
          <div style="${baseStyles}">
            <div style="flex: 1; display: flex; flex-direction: column; padding: 50px;">
              <!-- Empty left side for text overlay -->
            </div>
            <div style="width: 40%; background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center;">
              ${slide.imageUrl ? `<img src="${slide.imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" crossorigin="anonymous" />` : '<div style="width: 100%; height: 100%; background: rgba(0,0,0,0.1);"></div>'}
            </div>
          </div>
        `;
      }
      // For other slides, just render background + image overlay
      return `
        <div style="${baseStyles}">
          ${backgroundImageOverlay}
        </div>
      `;
    }

    // Content wrapper with z-index to appear above background image
    const contentWrapper = (content: string) => `
      <div style="position: relative; z-index: 1; width: 100%; height: 100%; display: flex;">
        ${content}
      </div>
    `;

    switch (slide.type) {
      case 'title':
        return `
          <div style="${baseStyles}">
            ${backgroundImageOverlay}
            ${contentWrapper(`
              <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 60px;">
                <h1 style="font-size: 56px; font-weight: bold; color: ${template.colors.text}; font-family: ${fontStack}; margin-bottom: 24px; line-height: 1.2;">
                  ${slide.title}
                </h1>
                ${slide.subtitle ? `<p style="font-size: 28px; color: ${template.colors.secondary}; font-family: ${bodyFontStack}; opacity: 0.85;">${slide.subtitle}</p>` : ''}
              </div>
            `)}
          </div>
        `;

      case 'content':
        return `
          <div style="${baseStyles}">
            ${backgroundImageOverlay}
            ${contentWrapper(`
              <div style="width: 100%; height: 100%; display: flex; flex-direction: column; padding: 50px 60px;">
                <h2 style="font-size: 40px; font-weight: bold; color: ${template.colors.text}; font-family: ${fontStack}; margin-bottom: 32px;">
                  ${slide.title}
                </h2>
                <ul style="list-style: none; padding: 0; margin: 0;">
                  ${(slide.content || []).map(item => `
                    <li style="display: flex; align-items: flex-start; gap: 16px; font-size: 24px; color: ${template.colors.text}; font-family: ${bodyFontStack}; margin-bottom: 20px; line-height: 1.4;">
                      <span style="width: 12px; height: 12px; border-radius: 50%; background: ${template.colors.primary}; flex-shrink: 0; margin-top: 10px;"></span>
                      ${item}
                    </li>
                  `).join('')}
                </ul>
              </div>
            `)}
          </div>
        `;

      case 'two-column':
        return `
          <div style="${baseStyles}">
            ${backgroundImageOverlay}
            ${contentWrapper(`
              <div style="width: 100%; height: 100%; display: flex; flex-direction: column; padding: 50px 60px;">
                <h2 style="font-size: 40px; font-weight: bold; color: ${template.colors.text}; font-family: ${fontStack}; margin-bottom: 32px;">
                  ${slide.title}
                </h2>
                <div style="display: flex; gap: 50px; flex: 1;">
                  <div style="flex: 1;">
                    ${(slide.leftColumn || []).map(item => `
                      <p style="display: flex; align-items: flex-start; gap: 12px; font-size: 22px; color: ${template.colors.text}; font-family: ${bodyFontStack}; margin-bottom: 16px; line-height: 1.4;">
                        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${template.colors.primary}; flex-shrink: 0; margin-top: 8px;"></span>
                        ${item}
                      </p>
                    `).join('')}
                  </div>
                  <div style="flex: 1;">
                    ${(slide.rightColumn || []).map(item => `
                      <p style="display: flex; align-items: flex-start; gap: 12px; font-size: 22px; color: ${template.colors.text}; font-family: ${bodyFontStack}; margin-bottom: 16px; line-height: 1.4;">
                        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${template.colors.secondary}; flex-shrink: 0; margin-top: 8px;"></span>
                        ${item}
                      </p>
                    `).join('')}
                  </div>
                </div>
              </div>
            `)}
          </div>
        `;

      case 'quote':
        return `
          <div style="${baseStyles}">
            ${backgroundImageOverlay}
            ${contentWrapper(`
              <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 80px;">
                <div style="font-size: 72px; color: ${template.colors.primary}; opacity: 0.5; margin-bottom: 24px;">"</div>
                <blockquote style="font-size: 32px; font-style: italic; color: ${template.colors.text}; font-family: ${bodyFontStack}; margin-bottom: 28px; line-height: 1.5; max-width: 85%;">
                  ${slide.title}
                </blockquote>
                ${slide.quoteAuthor ? `<cite style="font-size: 22px; color: ${template.colors.secondary}; font-style: normal;">— ${slide.quoteAuthor}</cite>` : ''}
              </div>
            `)}
          </div>
        `;

      case 'closing':
        return `
          <div style="${baseStyles}">
            ${backgroundImageOverlay}
            ${contentWrapper(`
              <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 60px;">
                <h1 style="font-size: 52px; font-weight: bold; color: ${template.colors.text}; font-family: ${fontStack}; margin-bottom: 24px;">
                  ${slide.title}
                </h1>
                ${slide.subtitle ? `<p style="font-size: 28px; color: ${template.colors.secondary}; font-family: ${bodyFontStack}; opacity: 0.85; margin-bottom: 32px;">${slide.subtitle}</p>` : ''}
                ${slide.content ? `
                  <div>
                    ${slide.content.map(item => `
                      <p style="font-size: 20px; color: ${template.colors.text}; font-family: ${bodyFontStack}; opacity: 0.75; margin-bottom: 10px;">${item}</p>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `)}
          </div>
        `;

      case 'image':
        return `
          <div style="${baseStyles}">
            <div style="flex: 1; display: flex; flex-direction: column; padding: 50px;">
              <h2 style="font-size: 36px; font-weight: bold; color: ${template.colors.text}; font-family: ${fontStack}; margin-bottom: 28px;">
                ${slide.title}
              </h2>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${(slide.content || []).map(item => `
                  <li style="display: flex; align-items: flex-start; gap: 12px; font-size: 20px; color: ${template.colors.text}; font-family: ${bodyFontStack}; margin-bottom: 14px; line-height: 1.4;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${template.colors.primary}; flex-shrink: 0; margin-top: 8px;"></span>
                    ${item}
                  </li>
                `).join('')}
              </ul>
            </div>
            <div style="width: 40%; background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center;">
              ${slide.imageUrl ? `<img src="${slide.imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" crossorigin="anonymous" />` : '<p style="color: rgba(255,255,255,0.5);">Image</p>'}
            </div>
          </div>
        `;

      default:
        return `<div style="${baseStyles}"></div>`;
    }
  };

  const exportPDF = async () => {
    if (slides.length === 0) return;

    setIsExporting(true);
    setExportProgress(0);

    toast({
      title: "Generating PDF",
      description: "Please wait...",
    });

    try {
      const template = getTemplate(templateId);
      const { width, height } = dimensions[aspectRatio];
      const orientation = aspectRatio === '1:1' ? 'portrait' as const : 'landscape' as const;
      
      const pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [width, height],
        compress: true,
      });

      // Load fonts with fallback system
      const fontLink = document.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.href = `https://fonts.googleapis.com/css2?family=${template.font.heading.replace(/ /g, '+')}:wght@400;700&family=${template.font.body.replace(/ /g, '+')}:wght@400;700&display=swap`;
      document.head.appendChild(fontLink);
      
      // Wait for fonts to load with increased timeout
      await new Promise(resolve => setTimeout(resolve, 500));
      if (document.fonts) {
        try {
          await Promise.race([
            document.fonts.ready,
            new Promise(resolve => setTimeout(resolve, 2000))
          ]);
        } catch {
          // Continue even if fonts don't load
        }
      }

      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      document.body.appendChild(container);

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        setExportProgress(Math.round(((i + 0.5) / slides.length) * 100));

        container.innerHTML = renderSlideHTML(slide, template, width, height);
        
        // Wait for images to load
        const images = container.querySelectorAll('img');
        await Promise.all(
          Array.from(images).map(
            img =>
              new Promise(resolve => {
                if (img.complete) resolve(true);
                else {
                  img.onload = () => resolve(true);
                  img.onerror = () => resolve(false);
                }
              })
          )
        );
        
        await new Promise(resolve => setTimeout(resolve, 200));

        const canvas = await html2canvas(container, {
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          width,
          height,
        });

        if (i > 0) {
          pdf.addPage([width, height], orientation);
        }

        const imgData = canvas.toDataURL('image/jpeg', 0.85);
        pdf.addImage(imgData, 'JPEG', 0, 0, width, height, undefined, 'FAST');
        
        setExportProgress(Math.round(((i + 1) / slides.length) * 100));
      }

      document.body.removeChild(container);

      const blob = pdf.output('blob');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "PDF Ready",
        description: `Exported ${slides.length} slides.`,
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: "Export Failed",
        description: "Error generating PDF.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const exportPPTX = async () => {
    if (slides.length === 0) return;

    setIsExporting(true);
    setExportProgress(0);

    toast({
      title: "Generating PowerPoint",
      description: "Please wait...",
    });

    try {
      const template = getTemplate(templateId);
      const pptx = new pptxgen();
      
      // Set presentation properties
      pptx.author = 'Presentation Generator';
      pptx.title = title;
      pptx.subject = 'Generated Presentation';
      
      // Get dimensions for rendering
      const { width, height } = dimensions[aspectRatio];
      
      // Set slide dimensions in inches (pptxgenjs uses inches)
      if (aspectRatio === '16:9') {
        pptx.defineLayout({ name: 'LAYOUT_16x9', width: 10, height: 5.625 });
        pptx.layout = 'LAYOUT_16x9';
      } else if (aspectRatio === '4:3') {
        pptx.defineLayout({ name: 'LAYOUT_4x3', width: 10, height: 7.5 });
        pptx.layout = 'LAYOUT_4x3';
      } else {
        pptx.defineLayout({ name: 'LAYOUT_1x1', width: 10, height: 10 });
        pptx.layout = 'LAYOUT_1x1';
      }

      // Load fonts for accurate rendering
      const fontLink = document.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.href = `https://fonts.googleapis.com/css2?family=${template.font.heading.replace(/ /g, '+')}:wght@400;700&family=${template.font.body.replace(/ /g, '+')}:wght@400;700&display=swap`;
      document.head.appendChild(fontLink);
      
      // Wait for fonts to load
      await new Promise(resolve => setTimeout(resolve, 500));
      if (document.fonts) {
        try {
          await Promise.race([
            document.fonts.ready,
            new Promise(resolve => setTimeout(resolve, 2000))
          ]);
        } catch {
          // Continue even if fonts don't load
        }
      }

      // Create container for rendering (same approach as PDF export)
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      document.body.appendChild(container);

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        setExportProgress(Math.round(((i + 0.5) / slides.length) * 100));

        // Render slide as HTML (same as PDF approach)
        container.innerHTML = renderSlideHTML(slide, template, width, height);
        
        // Wait for images to load
        const images = container.querySelectorAll('img');
        await Promise.all(
          Array.from(images).map(
            img =>
              new Promise(resolve => {
                if (img.complete) resolve(true);
                else {
                  img.onload = () => resolve(true);
                  img.onerror = () => resolve(false);
                }
              })
          )
        );
        
        await new Promise(resolve => setTimeout(resolve, 200));

        // Capture slide as image using html2canvas (same as PDF)
        const canvas = await html2canvas(container, {
          scale: 1.5, // Reduced for smaller file size
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          width,
          height,
        });

        // Convert to JPEG for smaller file size (reduces by ~70%)
        const base64Image = canvas.toDataURL('image/jpeg', 0.85);
        
        // Extract base64 data without the data URL prefix for pptxgenjs
        const base64Data = base64Image.split(',')[1];

        // Create slide with rendered image as background
        const pptSlide = pptx.addSlide();
        
        // Set the rendered image as the slide background
        // pptxgenjs expects format: "image/jpeg;base64,..." without the "data:" prefix
        pptSlide.background = { data: `image/jpeg;base64,${base64Data}` };
        
        setExportProgress(Math.round(((i + 1) / slides.length) * 100));
      }

      // Clean up
      document.body.removeChild(container);

      await pptx.writeFile({ fileName: `${title}.pptx` });

      toast({
        title: "PowerPoint Ready",
        description: `Exported ${slides.length} slides.`,
      });
    } catch (error) {
      console.error('PPTX export error:', error);
      toast({
        title: "Export Failed",
        description: "Error generating PowerPoint.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  // Editable PPTX export with native pptxgenjs elements (pure native, no background image)
  const exportPPTXEditable = async () => {
    if (slides.length === 0) return;

    setIsExporting(true);
    setExportProgress(0);

    toast({
      title: "Generating Editable PowerPoint",
      description: "Please wait...",
    });

    try {
      const template = getTemplate(templateId);
      const pptx = new pptxgen();
      
      pptx.author = 'Presentation Generator';
      pptx.title = title;
      pptx.subject = 'Generated Presentation';
      
      // Set slide dimensions
      if (aspectRatio === '16:9') {
        pptx.defineLayout({ name: 'LAYOUT_16x9', width: 10, height: 5.625 });
        pptx.layout = 'LAYOUT_16x9';
      } else if (aspectRatio === '4:3') {
        pptx.defineLayout({ name: 'LAYOUT_4x3', width: 10, height: 7.5 });
        pptx.layout = 'LAYOUT_4x3';
      } else {
        pptx.defineLayout({ name: 'LAYOUT_1x1', width: 10, height: 10 });
        pptx.layout = 'LAYOUT_1x1';
      }

      const bgColor = hslToHex(template.colors.background);
      const textColor = hslToHex(template.colors.text);
      const primaryColor = hslToHex(template.colors.primary);
      const secondaryColor = hslToHex(template.colors.secondary);
      const headingFont = template.font.heading;
      const bodyFont = template.font.body;

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        setExportProgress(Math.round(((i + 0.5) / slides.length) * 100));

        const pptSlide = pptx.addSlide();
        
        // Set solid background color
        pptSlide.background = { color: bgColor };

        // Add background image with overlay if present (for non-image slides)
        if (slide.imageUrl && slide.type !== 'image') {
          try {
            const base64Img = await imageToBase64(slide.imageUrl);
            if (base64Img) {
              pptSlide.addImage({
                data: base64Img,
                x: 0, y: 0, w: '100%', h: '100%',
                sizing: { type: 'cover', w: '100%', h: '100%' },
              });
              pptSlide.addShape('rect', {
                x: 0, y: 0, w: '100%', h: '100%',
                fill: { color: bgColor, transparency: 60 },
              });
            }
          } catch { /* skip background image on error */ }
        }

        switch (slide.type) {
          case 'title':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '35%', w: '90%', h: '20%',
              fontSize: 36, bold: true, align: 'center', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.subtitle) {
              pptSlide.addText(slide.subtitle, {
                x: '10%', y: '55%', w: '80%', h: '10%',
                fontSize: 18, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: secondaryColor,
              });
            }
            break;

          case 'content':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '5%', w: '90%', h: '12%',
              fontSize: 26, bold: true, align: 'left', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.content && slide.content.length > 0) {
              const bulletText = slide.content.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: primaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(bulletText, {
                x: '5%', y: '20%', w: '90%', h: '70%',
                fontSize: 16,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 6,
              });
            }
            break;

          case 'two-column':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '5%', w: '90%', h: '12%',
              fontSize: 26, bold: true, align: 'left', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.leftColumn && slide.leftColumn.length > 0) {
              const leftBullets = slide.leftColumn.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: primaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(leftBullets, {
                x: '5%', y: '20%', w: '42%', h: '70%',
                fontSize: 14,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 5,
              });
            }
            if (slide.rightColumn && slide.rightColumn.length > 0) {
              const rightBullets = slide.rightColumn.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: secondaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(rightBullets, {
                x: '52%', y: '20%', w: '42%', h: '70%',
                fontSize: 14,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 5,
              });
            }
            break;

          case 'image':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '5%', w: '55%', h: '12%',
              fontSize: 22, bold: true, align: 'left', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.content && slide.content.length > 0) {
              const bulletText = slide.content.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: primaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(bulletText, {
                x: '5%', y: '20%', w: '55%', h: '70%',
                fontSize: 13,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 4,
              });
            }
            if (slide.imageUrl) {
              try {
                const base64Img = await imageToBase64(slide.imageUrl);
                if (base64Img) {
                  pptSlide.addImage({
                    data: base64Img,
                    x: '62%', y: '10%', w: '35%', h: '80%',
                    sizing: { type: 'cover', w: '100%', h: '100%' },
                  });
                }
              } catch { /* skip image on error */ }
            }
            break;

          case 'quote':
            pptSlide.addText('"', {
              x: '10%', y: '15%', w: '20%', h: '15%',
              fontSize: 60, align: 'center',
              fontFace: headingFont,
              color: primaryColor,
              transparency: 50,
            });
            pptSlide.addText(slide.title || '', {
              x: '10%', y: '30%', w: '80%', h: '35%',
              fontSize: 22, italic: true, align: 'center', valign: 'middle',
              fontFace: bodyFont,
              color: textColor,
            });
            if (slide.quoteAuthor) {
              pptSlide.addText(`— ${slide.quoteAuthor}`, {
                x: '10%', y: '68%', w: '80%', h: '10%',
                fontSize: 16, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: secondaryColor,
              });
            }
            break;

          case 'closing':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '30%', w: '90%', h: '15%',
              fontSize: 36, bold: true, align: 'center', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.subtitle) {
              pptSlide.addText(slide.subtitle, {
                x: '10%', y: '48%', w: '80%', h: '10%',
                fontSize: 18, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: secondaryColor,
              });
            }
            if (slide.content && slide.content.length > 0) {
              const closingText = slide.content.join('\n');
              pptSlide.addText(closingText, {
                x: '15%', y: '62%', w: '70%', h: '25%',
                fontSize: 12, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: textColor,
                transparency: 25,
              });
            }
            break;

          default:
            pptSlide.addText(slide.title || 'Untitled', {
              x: '5%', y: '40%', w: '90%', h: '20%',
              fontSize: 26, bold: true, align: 'center', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
        }

        setExportProgress(Math.round(((i + 1) / slides.length) * 100));
      }

      await pptx.writeFile({ fileName: `${title}.pptx` });

      toast({
        title: "Editable PowerPoint Ready",
        description: `Exported ${slides.length} slides with editable text.`,
      });
    } catch (error) {
      console.error('Editable PPTX export error:', error);
      toast({
        title: "Export Failed",
        description: "Error generating editable PowerPoint.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  // Hybrid PPTX: pixel-perfect background (no text) + native editable text on top
  const exportPPTXHybrid = async () => {
    if (slides.length === 0) return;

    setIsExporting(true);
    setExportProgress(0);

    toast({
      title: "Generating Hybrid PowerPoint",
      description: "Pixel-perfect backgrounds + editable text...",
    });

    try {
      const template = getTemplate(templateId);
      const pptx = new pptxgen();
      
      pptx.author = 'Presentation Generator';
      pptx.title = title;
      pptx.subject = 'Generated Presentation';
      
      const { width, height } = dimensions[aspectRatio];
      
      // Set slide dimensions in inches
      let slideWidth = 10;
      let slideHeight = 5.625;
      if (aspectRatio === '16:9') {
        pptx.defineLayout({ name: 'LAYOUT_16x9', width: 10, height: 5.625 });
        pptx.layout = 'LAYOUT_16x9';
        slideHeight = 5.625;
      } else if (aspectRatio === '4:3') {
        pptx.defineLayout({ name: 'LAYOUT_4x3', width: 10, height: 7.5 });
        pptx.layout = 'LAYOUT_4x3';
        slideHeight = 7.5;
      } else {
        pptx.defineLayout({ name: 'LAYOUT_1x1', width: 10, height: 10 });
        pptx.layout = 'LAYOUT_1x1';
        slideHeight = 10;
      }

      // Load fonts
      const fontLink = document.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.href = `https://fonts.googleapis.com/css2?family=${template.font.heading.replace(/ /g, '+')}:wght@400;700&family=${template.font.body.replace(/ /g, '+')}:wght@400;700&display=swap`;
      document.head.appendChild(fontLink);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      if (document.fonts) {
        try {
          await Promise.race([
            document.fonts.ready,
            new Promise(resolve => setTimeout(resolve, 2000))
          ]);
        } catch { /* continue */ }
      }

      // Create container for background rendering
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      document.body.appendChild(container);

      const textColor = hslToHex(template.colors.text);
      const primaryColor = hslToHex(template.colors.primary);
      const secondaryColor = hslToHex(template.colors.secondary);
      const headingFont = template.font.heading;
      const bodyFont = template.font.body;

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        setExportProgress(Math.round(((i + 0.3) / slides.length) * 100));

        // Render background-only HTML (no text)
        container.innerHTML = renderSlideBackgroundHTML(slide, template, width, height);
        
        // Wait for images to load
        const images = container.querySelectorAll('img');
        await Promise.all(
          Array.from(images).map(
            img =>
              new Promise(resolve => {
                if (img.complete) resolve(true);
                else {
                  img.onload = () => resolve(true);
                  img.onerror = () => resolve(false);
                }
              })
          )
        );
        
        await new Promise(resolve => setTimeout(resolve, 150));

        // Capture background as image
        const canvas = await html2canvas(container, {
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          width,
          height,
        });

        const base64Image = canvas.toDataURL('image/jpeg', 0.9);
        const base64Data = base64Image.split(',')[1];

        // Create slide with pixel-perfect background
        const pptSlide = pptx.addSlide();
        pptSlide.background = { data: `image/jpeg;base64,${base64Data}` };

        // Now add native editable text elements on top
        switch (slide.type) {
          case 'title':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '35%', w: '90%', h: '20%',
              fontSize: 36, bold: true, align: 'center', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.subtitle) {
              pptSlide.addText(slide.subtitle, {
                x: '10%', y: '55%', w: '80%', h: '10%',
                fontSize: 18, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: secondaryColor,
              });
            }
            break;

          case 'content':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '5%', w: '90%', h: '12%',
              fontSize: 26, bold: true, align: 'left', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.content && slide.content.length > 0) {
              const bulletText = slide.content.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: primaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(bulletText, {
                x: '5%', y: '20%', w: '90%', h: '70%',
                fontSize: 16,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 6,
              });
            }
            break;

          case 'two-column':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '5%', w: '90%', h: '12%',
              fontSize: 26, bold: true, align: 'left', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.leftColumn && slide.leftColumn.length > 0) {
              const leftBullets = slide.leftColumn.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: primaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(leftBullets, {
                x: '5%', y: '20%', w: '42%', h: '70%',
                fontSize: 14,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 5,
              });
            }
            if (slide.rightColumn && slide.rightColumn.length > 0) {
              const rightBullets = slide.rightColumn.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: secondaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(rightBullets, {
                x: '52%', y: '20%', w: '42%', h: '70%',
                fontSize: 14,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 5,
              });
            }
            break;

          case 'image':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '5%', w: '55%', h: '12%',
              fontSize: 22, bold: true, align: 'left', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.content && slide.content.length > 0) {
              const bulletText = slide.content.map(item => ({
                text: item,
                options: { bullet: { code: '●', color: primaryColor }, indentLevel: 0 }
              }));
              pptSlide.addText(bulletText, {
                x: '5%', y: '20%', w: '55%', h: '70%',
                fontSize: 13,
                fontFace: bodyFont,
                color: textColor,
                valign: 'top',
                paraSpaceAfter: 4,
              });
            }
            break;

          case 'quote':
            pptSlide.addText('"', {
              x: '10%', y: '15%', w: '20%', h: '15%',
              fontSize: 60, align: 'center',
              fontFace: headingFont,
              color: primaryColor,
              transparency: 50,
            });
            pptSlide.addText(slide.title || '', {
              x: '10%', y: '30%', w: '80%', h: '35%',
              fontSize: 22, italic: true, align: 'center', valign: 'middle',
              fontFace: bodyFont,
              color: textColor,
            });
            if (slide.quoteAuthor) {
              pptSlide.addText(`— ${slide.quoteAuthor}`, {
                x: '10%', y: '68%', w: '80%', h: '10%',
                fontSize: 16, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: secondaryColor,
              });
            }
            break;

          case 'closing':
            pptSlide.addText(slide.title || '', {
              x: '5%', y: '30%', w: '90%', h: '15%',
              fontSize: 36, bold: true, align: 'center', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
            if (slide.subtitle) {
              pptSlide.addText(slide.subtitle, {
                x: '10%', y: '48%', w: '80%', h: '10%',
                fontSize: 18, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: secondaryColor,
              });
            }
            if (slide.content && slide.content.length > 0) {
              const closingText = slide.content.join('\n');
              pptSlide.addText(closingText, {
                x: '15%', y: '62%', w: '70%', h: '25%',
                fontSize: 12, align: 'center', valign: 'top',
                fontFace: bodyFont,
                color: textColor,
                transparency: 25,
              });
            }
            break;

          default:
            pptSlide.addText(slide.title || 'Untitled', {
              x: '5%', y: '40%', w: '90%', h: '20%',
              fontSize: 26, bold: true, align: 'center', valign: 'middle',
              fontFace: headingFont,
              color: textColor,
            });
        }

        setExportProgress(Math.round(((i + 1) / slides.length) * 100));
      }

      // Clean up
      document.body.removeChild(container);

      await pptx.writeFile({ fileName: `${title}.pptx` });

      toast({
        title: "Hybrid PowerPoint Ready",
        description: `Exported ${slides.length} slides with pixel-perfect design + editable text.`,
      });
    } catch (error) {
      console.error('Hybrid PPTX export error:', error);
      toast({
        title: "Export Failed",
        description: "Error generating hybrid PowerPoint.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return {
    exportPDF,
    exportPPTX,
    exportPPTXEditable,
    exportPPTXHybrid,
    isExporting,
    exportProgress,
  };
};
