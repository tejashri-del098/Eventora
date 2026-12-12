import { useEffect, useState } from 'react';

const TOKENS = ['brand', 'line', 'muted', 'surface', 'ink'] as const;
type Colors = Record<(typeof TOKENS)[number], string>;

function read(): Colors {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(TOKENS.map((t) => [t, style.getPropertyValue(`--${t}`).trim() || '#4f46e5'])) as Colors;
}

/**
 * Resolved theme colours for SVG chart libraries, which write colours as
 * attributes where CSS variables don't work. Updates when day/night mode changes.
 */
export function useThemeColors(): Colors {
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setColors(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return colors;
}
