import type { VehicleCategory } from '../types';

/**
 * Reads a local image file and returns a resized, compressed JPEG data URL.
 * Keeping uploads small lets everything fit comfortably in localStorage
 * (and later in any blob storage when a real backend is plugged in).
 */
export function fileToResizedDataUrl(
  file: File,
  maxDim = 1280,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Not an image file'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not load the image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas is not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const PLACEHOLDER_GRADIENTS: Record<VehicleCategory, [string, string]> = {
  economy: ['#FDE8EA', '#E11B2E'],
  compact: ['#E0F2FE', '#0284C7'],
  suv: ['#DCFCE7', '#16A34A'],
  luxury: ['#FEF3C7', '#D97706'],
  van: ['#EDE9FE', '#7C3AED'],
};

/**
 * A clean, ready-made SVG placeholder per category — used whenever a vehicle
 * (or an agency hero/logo) has no uploaded photo yet.
 */
export function categoryPlaceholder(category: VehicleCategory): string {
  const [from, to] = PLACEHOLDER_GRADIENTS[category];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'>
  <defs>
    <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='${from}'/>
      <stop offset='1' stop-color='${to}'/>
    </linearGradient>
  </defs>
  <rect width='800' height='500' fill='url(#bg)'/>
  <circle cx='400' cy='205' r='150' fill='rgba(255,255,255,0.14)'/>
  <g fill='rgba(255,255,255,0.92)'>
    <rect x='280' y='200' width='240' height='72' rx='22'/>
    <rect x='200' y='252' width='400' height='70' rx='26'/>
  </g>
  <g>
    <circle cx='282' cy='332' r='38' fill='rgba(255,255,255,0.92)'/>
    <circle cx='518' cy='332' r='38' fill='rgba(255,255,255,0.92)'/>
    <circle cx='282' cy='332' r='15' fill='${to}'/>
    <circle cx='518' cy='332' r='15' fill='${to}'/>
  </g>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\n\s*/g, ' '))}`;
}

/** Neutral placeholder for logos / hero images. */
export function neutralPlaceholder(kind: 'logo' | 'hero'): string {
  const svg =
    kind === 'logo'
      ? `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'><rect width='240' height='240' rx='48' fill='#ECEEF1'/><g fill='rgba(27,36,55,0.25)'><rect x='72' y='112' width='96' height='30' rx='10'/><rect x='54' y='130' width='132' height='30' rx='12'/></g><circle cx='84' cy='166' r='14' fill='rgba(27,36,55,0.25)'/><circle cx='156' cy='166' r='14' fill='rgba(27,36,55,0.25)'/></svg>`
      : `<svg xmlns='http://www.w3.org/2000/svg' width='1440' height='480' viewBox='0 0 1440 480'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#1B2437'/><stop offset='1' stop-color='#0F1524'/></linearGradient></defs><rect width='1440' height='480' fill='url(#g)'/><g fill='rgba(255,255,255,0.12)'><rect x='500' y='210' width='440' height='110' rx='36'/><rect x='380' y='270' width='680' height='100' rx='40'/></g><circle cx='540' cy='380' r='52' fill='rgba(255,255,255,0.16)'/><circle cx='900' cy='380' r='52' fill='rgba(255,255,255,0.16)'/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
