export interface ProcessedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  aspectRatio: '3:4' | '4:5' | '1:1' | '4:3' | '16:9';
  palette: string[];
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10MB raw file limit
const MAX_STORED_DATA_URL_CHARS = 180000; // Fits safely inside Firestore 200k rule limit

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Please upload a valid JPG, PNG, WebP, GIF, or SVG image.';
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return 'Image file must be under 10 MB.';
  }
  return null;
}

function closestAspectRatio(w: number, h: number): '3:4' | '4:5' | '1:1' | '4:3' | '16:9' {
  const ratio = w / Math.max(1, h);
  const candidates: Array<{ label: '3:4' | '4:5' | '1:1' | '4:3' | '16:9'; value: number }> = [
    { label: '3:4', value: 0.75 },
    { label: '4:5', value: 0.8 },
    { label: '1:1', value: 1 },
    { label: '4:3', value: 1.333 },
    { label: '16:9', value: 1.777 },
  ];
  let best = candidates[0];
  let minDiff = Math.abs(ratio - best.value);
  for (const c of candidates.slice(1)) {
    const diff = Math.abs(ratio - c.value);
    if (diff < minDiff) {
      best = c;
      minDiff = diff;
    }
  }
  return best.label;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { r: 197, g: 166, b: 160 };
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function extractColorsFromCanvas(canvas: HTMLCanvasElement, count = 5): string[] {
  const ctx = canvas.getContext('2d');
  if (!ctx) return ['#FAF9F6', '#EAD8D5', '#C5A6A0', '#85817B', '#242321'];

  const sampleSize = 40;
  const off = document.createElement('canvas');
  off.width = sampleSize;
  off.height = sampleSize;
  const offCtx = off.getContext('2d');
  if (!offCtx) return ['#FAF9F6', '#EAD8D5', '#C5A6A0', '#85817B', '#242321'];

  offCtx.drawImage(canvas, 0, 0, sampleSize, sampleSize);
  const data = offCtx.getImageData(0, 0, sampleSize, sampleSize).data;

  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = Math.round(data[i] / 28) * 28;
    const g = Math.round(data[i + 1] / 28) * 28;
    const b = Math.round(data[i + 2] / 28) * 28;
    const key = `${r},${g},${b}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.r += data[i];
      existing.g += data[i + 1];
      existing.b += data[i + 2];
      existing.n += 1;
    } else {
      buckets.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], n: 1 });
    }
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.n - a.n);
  const picked: Array<{ r: number; g: number; b: number; hex: string }> = [];

  for (const item of sorted) {
    const r = item.r / item.n;
    const g = item.g / item.n;
    const b = item.b / item.n;
    const tooClose = picked.some(
      (p) => Math.hypot(p.r - r, p.g - g, p.b - b) < 42
    );
    if (!tooClose) {
      picked.push({ r, g, b, hex: rgbToHex(r, g, b) });
    }
    if (picked.length >= count) break;
  }

  while (picked.length < count && sorted.length > picked.length) {
    const item = sorted[picked.length];
    picked.push({
      r: item.r / item.n,
      g: item.g / item.n,
      b: item.b / item.n,
      hex: rgbToHex(item.r / item.n, item.g / item.n, item.b / item.n),
    });
  }

  return picked.length > 0
    ? picked.map((p) => p.hex)
    : ['#FAF9F6', '#EAD8D5', '#C5A6A0', '#85817B', '#242321'];
}

export async function extractColorsFromUrl(imageUrl: string, count = 5): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(200, img.naturalWidth || 200);
      canvas.height = Math.min(200, img.naturalHeight || 200);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(extractColorsFromCanvas(canvas, count));
      } else {
        resolve(['#FAF9F6', '#EAD8D5', '#C5A6A0', '#85817B', '#242321']);
      }
    };
    img.onerror = () => resolve(['#FAF9F6', '#EAD8D5', '#C5A6A0', '#85817B', '#242321']);
    img.src = imageUrl;
  });
}

export async function processImageUpload(file: File): Promise<ProcessedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image file.'));
      el.src = objectUrl;
    });

    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const targetW = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const targetH = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image processing.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const palette = extractColorsFromCanvas(canvas, 5);

    let quality = 0.84;
    let dataUrl = canvas.toDataURL('image/webp', quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    while (dataUrl.length > MAX_STORED_DATA_URL_CHARS && quality > 0.4) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > MAX_STORED_DATA_URL_CHARS) {
      const smallerCanvas = document.createElement('canvas');
      smallerCanvas.width = Math.round(targetW * 0.65);
      smallerCanvas.height = Math.round(targetH * 0.65);
      const sCtx = smallerCanvas.getContext('2d');
      if (sCtx) {
        sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
        dataUrl = smallerCanvas.toDataURL('image/jpeg', 0.72);
      }
    }

    return {
      dataUrl,
      width: targetW,
      height: targetH,
      aspectRatio: closestAspectRatio(targetW, targetH),
      palette,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function downloadImageAsset(imageUrl: string, filename: string): Promise<void> {
  const safeName = filename.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'moodly-asset';
  if (imageUrl.startsWith('data:')) {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `${safeName}.${imageUrl.includes('svg') ? 'svg' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  const res = await fetch(imageUrl);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
