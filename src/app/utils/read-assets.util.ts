import { environment } from '../../environments/environment';

/** Options for Cloudinary delivery. Ignored when images are served locally. */
export interface ImageOptions {
  /** Target display width in CSS pixels; Cloudinary scales down to it (never up). */
  width?: number;
  /** Extra Cloudinary transformation, e.g. 'c_thumb,g_face,ar_1:1'. */
  transform?: string;
}

type AssetDir = 'images' | 'icons';

/**
 * Builds the URL for a file in src/assets/{images,icons}.
 * With a Cloudinary cloud name configured, raster images come from the Cloudinary CDN
 * (auto format + quality, resized to `width`). SVGs always stay local: they are tiny,
 * and Cloudinary often blocks SVG delivery by default.
 */
function assetUrl(dir: AssetDir, name: string, options: ImageOptions = {}): string {
  if (!name) return '';
  if (/^(https?:)?\/\//.test(name)) return name; // already an absolute URL

  const { cloudName, folder } = environment.cloudinary;
  const isSvg = /\.svg$/i.test(name);
  if (!cloudName || isSvg) return `assets/${dir}/${name}`;

  const publicId = `${folder}/${dir}/${name.replace(/\.[^.]+$/, '')}`;
  const transforms = ['f_auto', 'q_auto'];
  if (options.transform) transforms.push(options.transform);
  if (options.width) transforms.push('c_limit', `w_${options.width}`, 'dpr_2.0');
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join(',')}/${encodeURI(publicId)}`;
}

export function readIcon(name: string, options?: ImageOptions): string {
  return assetUrl('icons', name, options);
}

export function readImage(name: string, options?: ImageOptions): string {
  return assetUrl('images', name, options);
}
