import { Pipe, PipeTransform } from '@angular/core';
import { cloudinaryImage } from '../../utils/read-assets.util';

/** `url | image: 640 : transform` -> optimised Cloudinary URL for that display width. */
@Pipe({ name: 'image' })
export class ImagePipe implements PipeTransform {
  transform(url: string | null | undefined, width?: number, transform?: string): string {
    return cloudinaryImage(url ?? '', { width, transform });
  }
}
