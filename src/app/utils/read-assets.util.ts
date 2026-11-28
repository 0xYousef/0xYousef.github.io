/** Options for Cloudinary delivery. */
export interface ImageOptions {
  /** Target display width in CSS pixels; Cloudinary scales down to it (never up). */
  width?: number;
  /** Extra Cloudinary transformation, e.g. 'c_thumb,g_face,ar_1:1'. */
  transform?: string;
}

/** Head-and-shoulders portrait cut from a full photo by Cloudinary's face detection. */
export const HEADSHOT_TRANSFORM = 'c_thumb,g_face,ar_1:1,w_660,z_0.55';

/**
 * Image links in MongoDB are Cloudinary delivery URLs. This adds automatic format/quality and
 * resizing to them. SVGs are never served: Cloudinary converts them to PNG via the extension.
 * Other URLs are returned unchanged.
 */
export function cloudinaryImage(url: string, options: ImageOptions = {}): string {
  const m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/.exec(url);
  if (!m) return url;
  return `${m[1]}${transformPath(options)}/${m[2].replace(/\.svg$/i, '.png')}`;
}

/**
 * Square face crop of a Cloudinary photo as a PNG, for the browser tab icon.
 * `round` cuts it to a circle (tab icon); leave it square for apple-touch-icon, which iOS rounds itself.
 */
export function faceIcon(url: string, size: number, round: boolean): string {
  const m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+?)(\.[a-z0-9]+)?$/i.exec(url);
  if (!m) return '';
  const steps = [`c_thumb,g_face,ar_1:1,w_${size},z_0.75`, round ? 'r_max' : '', 'f_png'].filter(Boolean);
  return `${m[1]}${steps.join('/')}/${m[2]}.png`;
}

/**
 * Cloudinary transformation path. A custom transform (e.g. a face crop) runs first as its own
 * step, then automatic format/quality and resizing; separate steps keep crop modes from clashing.
 */
function transformPath(options: ImageOptions): string {
  const delivery = ['f_auto', 'q_auto'];
  if (options.width) delivery.push('c_limit', `w_${options.width}`, 'dpr_2.0');
  return [options.transform, delivery.join(',')].filter(Boolean).join('/');
}
