import { Squares2X2Icon, CubeIcon, FolderIcon, InboxIcon, ClipboardDocumentListIcon, HomeIcon, PhotoIcon, DocumentTextIcon, BuildingOffice2Icon, WrenchScrewdriverIcon, QuestionMarkCircleIcon, PhoneIcon, ChartBarIcon, MagnifyingGlassIcon, AdjustmentsHorizontalIcon, CommandLineIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';

export const adminNavigation = [
  { group: 'Overview', pages: [
    { slug: 'dashboard', title: 'Overview', description: 'A clear view of your catalog, customers, and website.', icon: Squares2X2Icon },
  ] },
  { group: 'Catalog & customers', pages: [
    { slug: 'products', title: 'Products', description: 'Manage your catalog and choose which products appear on the homepage.', icon: CubeIcon },
    { slug: 'categories', title: 'Categories', description: 'Organize products into categories and subcategories. Drag to reorder.', icon: FolderIcon },
    { slug: 'inquiries', title: 'Inquiries', description: 'Read customer messages, track replies, and keep your inbox organized.', icon: InboxIcon },
    { slug: 'custom-orders', title: 'Custom orders', description: 'Review customer requirements and update each order’s progress.', icon: ClipboardDocumentListIcon },
  ] },
  { group: 'Website content', pages: [
    { slug: 'homepage', title: 'Homepage', description: 'Edit the welcome section, featured content, and calls to action.', icon: HomeIcon },
    { slug: 'gallery', title: 'Gallery', description: 'Organize your image collections and manage what visitors see.', icon: PhotoIcon },
    { slug: 'blogs', title: 'Articles', description: 'Write, preview, and publish articles for your customers.', icon: DocumentTextIcon },
    { slug: 'about', title: 'About', description: 'Tell your story and introduce your values, workshop, and team.', icon: BuildingOffice2Icon },
    { slug: 'services', title: 'Services', description: 'Manage the services and capabilities displayed on your website.', icon: WrenchScrewdriverIcon },
    { slug: 'faq', title: 'FAQs', description: 'Keep answers to common customer questions clear and up to date.', icon: QuestionMarkCircleIcon },
    { slug: 'contact', title: 'Business & contact', description: 'Update your business information, opening hours, and contact details.', icon: PhoneIcon },
  ] },
  { group: 'Insights & settings', pages: [
    { slug: 'performance', title: 'Performance', description: 'Review speed and responsiveness measurements collected in this browser.', icon: ChartBarIcon },
    { slug: 'seo', title: 'Search overview', description: 'Review search visibility, keywords, and indexing coverage.', icon: MagnifyingGlassIcon },
    { slug: 'seo-settings', title: 'Search settings', description: 'Manage business schema, service areas, tracking, and search defaults.', icon: AdjustmentsHorizontalIcon },
    { slug: 'seo-tools', title: 'Search tools', description: 'Run catalog-wide search improvements and export an audit.', icon: CommandLineIcon },
    { slug: 'settings', title: 'Settings', description: 'Manage website preferences, account security, and maintenance.', icon: Cog6ToothIcon },
  ] },
];

export const adminPages = adminNavigation.flatMap(section => section.pages.map(page => ({ ...page, group: section.group, href: `/admin/${page.slug}` })));
export function getAdminPage(pathname: string) {
  return adminPages.find(page => pathname === page.href || pathname.startsWith(`${page.href}/`)) || adminPages[0];
}
