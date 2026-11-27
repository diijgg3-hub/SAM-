import { MAX_IMAGE_BASE64_LEN } from './config.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function resizeImageToBase64(file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('INVALID_IMAGE_TYPE');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('IMAGE_READ_FAILED'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
    image.src = dataUrl;
  });

  let maxDim = 400;
  let quality = 0.6;
  let output = '';

  for (let attempt = 0; attempt < 4; attempt++) {
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('CANVAS_UNAVAILABLE');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    output = canvas.toDataURL('image/jpeg', quality);
    if (output.length <= MAX_IMAGE_BASE64_LEN && output.length <= 136000) {
      return output;
    }

    quality = Math.max(0.35, quality - 0.1);
    maxDim = Math.round(maxDim * 0.8);
  }

  if (output.length > MAX_IMAGE_BASE64_LEN) {
    throw new Error('IMAGE_TOO_LARGE');
  }

  return output;
}

export function estimateBase64Bytes(dataUrl) {
  if (!dataUrl) return 0;
  const base64Part = dataUrl.split(',')[1] || '';
  return Math.round((base64Part.length * 3) / 4);
}
