export const catalogue = {
  href: '/catalogues/Manish_Steel_Catalogue.pdf',
  filename: 'Manish_Steel_Catalogue.pdf',
  cover: '/catalogues/manish-steel-catalogue-cover.webp',
  details: 'PDF · 15 pages · 11.6 MB',
  pages: [
    'The collection',
    '66-inch Steel Daraj',
    '72-inch Steel Daraj',
    '72-inch Super Daraj',
    'Shreeman Shreemati with Shoe Drawer',
    'Twin Mirror Almirah',
    'Shreeman Shreemati with Display Shelves',
    'Two Door Dressing',
    'Three Door Almirah with Mirror',
    'Three Door Dressing',
    'Half Glass Door',
    'Office Almirah',
    'Office Tables',
    'Open Steel Racks',
    'Model index & enquiries',
  ],
} as const;

export const cataloguePageImage = (page: number) =>
  `/catalogues/pages/page-${String(page).padStart(2, '0')}.webp`;
