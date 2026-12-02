export const PRODUCT_IMAGE_LIMIT = 5 * 1024 * 1024;

export function validateProductImage(file: { type: string; size: number }): string | null {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Choose a JPG, PNG, or WebP image.';
  if (!file.size) return 'This image is empty. Choose another file.';
  if (file.size > PRODUCT_IMAGE_LIMIT) return 'Images must be 5 MB or smaller. Compress this image and try again.';
  return null;
}

/** Map uploaded URLs back to their slots without ever saving browser preview URLs. */
export function resolveProductImages(main: string, additional: string[], mainUpload: boolean, additionalUploads: boolean[], uploaded: string[]) {
  const expected = Number(mainUpload) + additionalUploads.filter(Boolean).length;
  if (uploaded.length !== expected) throw new Error('Some images did not upload. Your product has not been saved. Please try again.');
  let index = 0;
  const image = mainUpload ? uploaded[index++] : main;
  const images = additional.map((preview, slot) => additionalUploads[slot] ? uploaded[index++] : preview).filter(Boolean);
  if (!image) throw new Error('Add a main product image before saving.');
  if ([image, ...images].some(url => !/^https?:\/\//i.test(url) && !/^\/(?!\/)/.test(url))) throw new Error('An image is still a temporary preview. Upload it again before saving.');
  return { image, images };
}
