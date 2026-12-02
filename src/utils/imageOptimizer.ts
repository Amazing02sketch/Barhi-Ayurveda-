/**
 * BarhiSelect.in Image Auto-Optimization Engine
 * Downscales and compresses high-resolution product imagery during bulk add or manual addition
 * to deliver ultra-fast page load speeds, reduced bandwidth consumption, and sharp rendering.
 */

export interface ImageOptimizationResult {
  dataUrl: string;
  originalSize: number;
  optimizedSize: number;
  savedPercent: number;
  width: number;
  height: number;
}

/**
 * Format bytes into human-readable string (e.g. 1.2 MB or 85 KB)
 */
export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Optimizes an external image URL by injecting CDN-level downscaling & compression parameters
 * (e.g., Unsplash, Amazon, Cloudinary, Imgix)
 */
export function optimizeImageUrl(rawUrl: string, targetWidth = 800, quality = 80): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();

  // If already a base64 data URL, return as-is
  if (trimmed.startsWith('data:image/')) return trimmed;

  try {
    const urlObj = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);

    // 1. Unsplash Images: apply auto=format&fit=crop&w=...&q=...
    if (urlObj.hostname.includes('unsplash.com')) {
      urlObj.searchParams.set('auto', 'format');
      urlObj.searchParams.set('fit', 'crop');
      urlObj.searchParams.set('w', targetWidth.toString());
      urlObj.searchParams.set('q', quality.toString());
      return urlObj.toString();
    }

    // 2. Amazon Product Media (e.g. images-na.ssl-images-amazon.com, m.media-amazon.com)
    // Replace high-resolution _SL1500_ or _AC_SL1500_ with target dimension
    if (urlObj.hostname.includes('amazon') || urlObj.hostname.includes('ssl-images-amazon.com')) {
      const pathname = urlObj.pathname.replace(
        /\._AC_SL\d+_\./i,
        `._AC_SL${targetWidth}_.`
      ).replace(
        /\._SL\d+_\./i,
        `._SL${targetWidth}_.`
      ).replace(
        /\._UL\d+_\./i,
        `._UL${targetWidth}_.`
      );
      urlObj.pathname = pathname;
      return urlObj.toString();
    }

    // 3. Cloudinary or Imgix standard parameters
    if (urlObj.hostname.includes('cloudinary.com') || urlObj.hostname.includes('imgix.net')) {
      urlObj.searchParams.set('w', targetWidth.toString());
      urlObj.searchParams.set('q', quality.toString());
      urlObj.searchParams.set('auto', 'format');
      return urlObj.toString();
    }

    return trimmed;
  } catch {
    return trimmed;
  }
}

/**
 * Downscale and compress a high-resolution user-uploaded Image File using browser Canvas
 */
export async function compressAndDownscaleImageFile(
  file: File,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.82
): Promise<ImageOptimizationResult> {
  const originalSize = file.size;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        // Calculate aspect-ratio-preserving dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          // Fallback to original read result if canvas not supported
          return resolve({
            dataUrl: reader.result as string,
            originalSize,
            optimizedSize: originalSize,
            savedPercent: 0,
            width,
            height,
          });
        }

        // Apply high quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to compressed JPEG data URL
        const mimeType = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);

        // Approximate base64 string size in bytes
        const base64Length = dataUrl.length - (dataUrl.indexOf(',') + 1);
        const optimizedSize = Math.round((base64Length * 3) / 4);
        const savedPercent = originalSize > 0
          ? Math.max(0, Math.round(((originalSize - optimizedSize) / originalSize) * 100))
          : 0;

        resolve({
          dataUrl,
          originalSize,
          optimizedSize,
          savedPercent,
          width,
          height,
        });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
