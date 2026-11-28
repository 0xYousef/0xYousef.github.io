import { Pipe, PipeTransform } from '@angular/core';
import { ImageOptions, readIcon, readImage } from '../../utils/read-assets.util';

/** `'photo.jpg' | image: 640` resolves a file in assets/images (local or Cloudinary). */
@Pipe({ name: 'image' })
export class ImagePipe implements PipeTransform {
  transform(name: string | null | undefined, width?: number, transform?: string): string {
    return readImage(name ?? '', { width, transform } satisfies ImageOptions);
  }
}

/** `'logo.png' | icon: 80` resolves a file in assets/icons (local or Cloudinary). */
@Pipe({ name: 'icon' })
export class IconPipe implements PipeTransform {
  transform(name: string | null | undefined, width?: number): string {
    return readIcon(name ?? '', { width });
  }
}
