import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { hexToHsl } from '@/lib/utils';

interface DynamicThemeContextType {
  primaryColor: string;
  primaryHsl: { h: number; s: number; l: number } | null;
  useGradient: boolean;
}

const DynamicThemeContext = createContext<DynamicThemeContextType>({
  primaryColor: '#7c3aed',
  primaryHsl: null,
  useGradient: true,
});

export const useDynamicTheme = () => useContext(DynamicThemeContext);

interface DynamicThemeProviderProps {
  children: ReactNode;
}

// Calculate relative luminance for WCAG contrast calculation
const getRelativeLuminance = (h: number, s: number, l: number): number => {
  // Convert HSL to RGB
  const c = (1 - Math.abs(2 * l / 100 - 1)) * (s / 100);
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l / 100 - c / 2;
  
  let r = 0, g = 0, b = 0;
  
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  
  r = r + m;
  g = g + m;
  b = b + m;
  
  // Apply gamma correction
  const toLinear = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
};

// Determine if text should be white or dark based on background luminance
const shouldUseWhiteText = (h: number, s: number, l: number): boolean => {
  const luminance = getRelativeLuminance(h, s, l);
  // Use white text if background is dark (luminance < 0.4)
  return luminance < 0.4;
};

export const DynamicThemeProvider = ({ children }: DynamicThemeProviderProps) => {
  const { settings, loading } = useSiteSettings();

  useEffect(() => {
    if (loading || !settings.primary_color) return;

    const primaryColor = settings.primary_color;
    const useGradient = settings.use_gradient !== false; // Default to true
    
    try {
      // Convert hex to HSL
      const hsl = hexToHsl(primaryColor);
      if (!hsl) return;

      const { h, s, l } = hsl;
      const hslValue = `${h} ${s}% ${l}%`;

      // Create variants
      const darkerL = Math.max(l - 15, 10);
      const veryLightL = Math.min(l + 40, 97);
      const slightlyLighterL = Math.min(l + 5, 90);
      
      // Secondary color - shift hue by 80 degrees for complementary feel (only if gradient enabled)
      const secondaryH = useGradient ? (h + 80) % 360 : h;
      const secondaryS = useGradient ? s : s;
      const secondaryL = useGradient ? l : l;
      
      const root = document.documentElement;

      // Determine text color based on WCAG contrast
      const useWhiteText = shouldUseWhiteText(h, s, l);
      const foregroundValue = useWhiteText ? '0 0% 100%' : '222 47% 11%';

      // Update primary color variables for both light and dark modes
      root.style.setProperty('--primary', hslValue);
      root.style.setProperty('--primary-foreground', foregroundValue);
      
      // Update ring color to match primary
      root.style.setProperty('--ring', hslValue);
      
      // Update secondary color (same as primary if no gradient, or complementary if gradient)
      root.style.setProperty('--secondary', `${secondaryH} ${secondaryS}% ${secondaryL}%`);
      root.style.setProperty('--secondary-foreground', foregroundValue);
      
      // Update accent color (lighter version of primary)
      root.style.setProperty('--accent', `${h} ${Math.max(s - 20, 10)}% ${veryLightL}%`);
      root.style.setProperty('--accent-foreground', `${h} ${s}% ${darkerL}%`);

      // Update sidebar primary
      root.style.setProperty('--sidebar-primary', hslValue);
      root.style.setProperty('--sidebar-primary-foreground', foregroundValue);
      root.style.setProperty('--sidebar-ring', hslValue);

      // Update chart colors based on primary
      root.style.setProperty('--chart-1', hslValue);
      root.style.setProperty('--chart-2', `${(h + 40) % 360} ${s}% ${l}%`);
      root.style.setProperty('--chart-3', `${(h + 80) % 360} ${s}% ${l}%`);
      root.style.setProperty('--chart-4', `${(h + 120) % 360} ${s}% ${l}%`);
      root.style.setProperty('--chart-5', `${(h + 160) % 360} ${s}% ${l}%`);

      // Update gradient CSS variables
      if (useGradient) {
        root.style.setProperty('--gradient-primary', 
          `linear-gradient(135deg, hsl(${h} ${s}% ${l}%), hsl(${secondaryH} ${secondaryS}% ${secondaryL}%))`
        );
        root.style.setProperty('--gradient-secondary', 
          `linear-gradient(135deg, hsl(${secondaryH} ${secondaryS}% ${secondaryL}%), hsl(${(secondaryH + 60) % 360} ${Math.min(s + 10, 100)}% ${l}%))`
        );
      } else {
        // Solid color - no gradient
        root.style.setProperty('--gradient-primary', 
          `linear-gradient(135deg, hsl(${h} ${s}% ${l}%), hsl(${h} ${s}% ${l}%))`
        );
        root.style.setProperty('--gradient-secondary', 
          `linear-gradient(135deg, hsl(${h} ${s}% ${l}%), hsl(${h} ${s}% ${l}%))`
        );
      }
      
      root.style.setProperty('--gradient-glow', 
        `radial-gradient(ellipse at center, hsl(${h} ${s}% ${slightlyLighterL}% / 0.15), transparent 70%)`
      );
      
      // Shadow with primary color
      root.style.setProperty('--shadow-glow', 
        `0 0 60px hsl(${h} ${s}% ${slightlyLighterL}% / 0.2)`
      );

    } catch (error) {
      console.error('Error applying dynamic theme:', error);
    }
  }, [settings.primary_color, settings.use_gradient, loading]);

  const hsl = settings.primary_color ? hexToHsl(settings.primary_color) : null;

  return (
    <DynamicThemeContext.Provider value={{ 
      primaryColor: settings.primary_color, 
      primaryHsl: hsl,
      useGradient: settings.use_gradient !== false
    }}>
      {children}
    </DynamicThemeContext.Provider>
  );
};
