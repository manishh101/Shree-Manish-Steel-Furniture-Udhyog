export const workshopScenes = [
  {
    src: '/images/workshop-assembly.webp',
    title: 'Careful assembly',
    description: 'The care that goes into every fitting and connection.',
    alt: 'Illustration of gloved hands fitting a hinge to a steel almirah frame',
  },
  {
    src: '/images/workshop-finishing.webp',
    title: 'Considered finishes',
    description: 'Texture, colour and the details you see every day.',
    alt: 'Illustration of a powder-coated steel cabinet corner and silver handle',
  },
  {
    src: '/images/workshop-inspection.webp',
    title: 'Attention to detail',
    description: 'A closer look at alignment, fit and everyday function.',
    alt: 'Illustration of gloved hands checking the alignment of a steel drawer',
  },
];

// Retire the previous product-room images while retaining future admin uploads.
const previousWorkshopImages = new Set([
  'https://res.cloudinary.com/dwrrja8cz/image/upload/v1749582652/manish-steel/products/r8ees1hlotosgiuicwmu.jpg',
  'https://res.cloudinary.com/dwrrja8cz/image/upload/v1749582685/manish-steel/products/rnuw1pgpc7jr8opblw09.jpg',
  'https://res.cloudinary.com/dwrrja8cz/image/upload/v1749582690/manish-steel/products/wbnae5esnwtho7xnexfv.jpg',
]);

export function resolveWorkshopImages(images: string[] = []) {
  const current = images.filter(Boolean);
  return current.length && !current.every(image => previousWorkshopImages.has(image))
    ? current
    : workshopScenes.map(scene => scene.src);
}
