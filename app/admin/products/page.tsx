'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { FaCheck, FaImage, FaPencilAlt, FaPlus, FaSearch, FaSync, FaTimes, FaTrash } from 'react-icons/fa';
import AdminPageHeading from '@/components/admin/AdminPageHeading';
import AdminDialog from '@/components/admin/AdminDialog';
import OptimizedImage from '@/components/common/OptimizedImage';
import { useAdminDialog } from '@/hooks/useAdminDialog';
import { categoryAPI, Category, productAPI, Product } from '@/services/api';

const ProductFormEnhanced = dynamic(() => import('@/components/admin/ProductFormEnhanced'), {
  ssr: false,
  loading: () => <div role="status" className="p-8 text-sm text-slate-500">Loading product editor…</div>,
});

const placements = [
  { field: 'featured', label: 'Featured' },
  { field: 'isMostSelling', label: 'Most selling' },
  { field: 'isTopProduct', label: 'Top product' },
  { field: 'usedAsCategoryThumbnail', label: 'Category cover' },
] as const;
type Placement = typeof placements[number]['field'];
const pageSize = 20;

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [visibility, setVisibility] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const pendingRef = useRef(new Set<string>());
  const requestId = useRef(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editorState, setEditorState] = useState({ dirty: false, saving: false });
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const lastFieldRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => { setQuery(searchTerm.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);
  useEffect(() => {
    categoryAPI.getAll().then(setCategories).catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(async () => {
    const request = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const response = await productAPI.getAdminPage(page, pageSize, { search: query || undefined, category: category || undefined, visibility: visibility || undefined, sort });
      if (request !== requestId.current) return;
      const pages = Math.max(1, response.totalPages);
      setTotalPages(pages);
      setTotalProducts(response.totalProducts);
      if (page > pages) { setPage(pages); return; }
      setProducts(response.products);
    } catch (error) {
      if (request === requestId.current) setError(error instanceof Error ? error.message : 'Could not load products. Try again.');
    } finally {
      if (request === requestId.current) setLoading(false);
    }
  }, [page, query, category, visibility, sort]);
  useEffect(() => { loadProducts(); }, [loadProducts]);

  const closeEditor = useCallback(() => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setEditorState({ dirty: false, saving: false });
    setConfirmDiscard(false);
  }, []);
  const resumeEditing = useCallback(() => {
    setConfirmDiscard(false);
    requestAnimationFrame(() => lastFieldRef.current?.focus());
  }, []);
  const requestClose = useCallback(() => {
    if (editorState.saving) return;
    if (confirmDiscard) resumeEditing();
    else if (editorState.dirty) setConfirmDiscard(true);
    else closeEditor();
  }, [closeEditor, confirmDiscard, editorState, resumeEditing]);
  useAdminDialog(isModalOpen, dialogRef, requestClose);
  useEffect(() => { if (confirmDiscard) keepEditingRef.current?.focus(); }, [confirmDiscard]);
  useEffect(() => {
    if (!editorState.dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editorState.dirty]);

  const openEditor = (product: Product | null = null) => {
    setEditingProduct(product);
    setEditorState({ dirty: false, saving: false });
    setConfirmDiscard(false);
    setIsModalOpen(true);
  };
  const runAction = async (id: string, action: () => Promise<void>) => {
    if (pendingRef.current.has(id)) return;
    pendingRef.current.add(id);
    setPendingIds(new Set(pendingRef.current));
    setError('');
    try { await action(); }
    catch (error) { setError(error instanceof Error ? error.message : 'The change could not be saved. Try again.'); }
    finally { pendingRef.current.delete(id); setPendingIds(new Set(pendingRef.current)); }
  };
  const togglePlacement = (product: Product, field: Placement) => runAction(product._id, async () => {
    const next = !product[field];
    const update = { featured: productAPI.updateFeaturedStatus, isMostSelling: productAPI.updateMostSellingStatus, isTopProduct: productAPI.updateTopProductStatus, usedAsCategoryThumbnail: productAPI.updateCategoryThumbnailStatus }[field];
    await update(product._id, next);
    if (field === 'usedAsCategoryThumbnail') await loadProducts();
    else setProducts(previous => previous.map(item => item._id === product._id ? { ...item, [field]: next } : item));
    setNotice('Product placement updated.');
  });
  const deleteProduct = () => {
    if (!deleteTarget) return;
    const product = deleteTarget;
    runAction(product._id, async () => {
      await productAPI.delete(product._id);
      setDeleteTarget(null);
      setNotice(`“${product.name}” deleted.`);
      await loadProducts();
    });
  };
  const resetFilters = () => { setSearchTerm(''); setQuery(''); setCategory(''); setVisibility(''); setSort('newest'); setPage(1); };
  const hasFilters = !!(query || category || visibility);
  const renderPlacements = (product: Product) => <div className="flex max-w-xs flex-wrap gap-1.5">{placements.map(({ field, label }) => <button key={field} type="button" aria-pressed={!!product[field]} disabled={pendingIds.has(product._id)} onClick={() => togglePlacement(product, field)} className={`product-placement ${product[field] ? 'is-selected' : ''}`} title={`${product[field] ? 'Remove' : 'Use'} ${label.toLowerCase()} placement for ${product.name}`}>{product[field] && <FaCheck aria-hidden="true" className="h-2.5 w-2.5" />}{label}</button>)}</div>;
  const renderActions = (product: Product) => <div className="flex items-center gap-2"><button type="button" className="admin-button" onClick={() => openEditor(product)} disabled={pendingIds.has(product._id)} aria-label={`Edit ${product.name}`}><FaPencilAlt aria-hidden="true" className="h-3 w-3" />Edit</button><button type="button" className="admin-icon-button hover:!bg-red-50 hover:!text-red-600" aria-label={`Delete ${product.name}`} onClick={() => { setError(''); setDeleteTarget(product); }} disabled={pendingIds.has(product._id)}><FaTrash aria-hidden="true" className="h-3.5 w-3.5" /></button></div>;

  return <div className="admin-page space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><AdminPageHeading /><button type="button" onClick={() => openEditor()} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm text-white"><FaPlus aria-hidden="true" className="h-3 w-3" />Add Product</button></div>
    <section aria-label="Product filters" className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_180px_150px_150px_auto]">
        <div className="relative"><FaSearch aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 h-3.5 w-3.5 text-slate-400" /><input type="search" aria-label="Search products" placeholder="Search products or categories…" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} className="w-full py-2 pl-9 pr-3" /></div>
        <select aria-label="Filter by category" value={category} onChange={event => { setCategory(event.target.value); setPage(1); }} className="px-3"><option value="">All categories</option>{categories.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}</select>
        <select aria-label="Filter by visibility" value={visibility} onChange={event => { setVisibility(event.target.value); setPage(1); }} className="px-3"><option value="">All visibility</option><option value="visible">Visible</option><option value="hidden">Hidden</option></select>
        <select aria-label="Sort products" value={sort} onChange={event => { setSort(event.target.value); setPage(1); }} className="px-3"><option value="newest">Newest first</option><option value="name-asc">Name: A–Z</option><option value="name-desc">Name: Z–A</option></select>
        <button type="button" className="admin-button" onClick={() => loadProducts()} disabled={loading}><FaSync aria-hidden="true" className={loading ? 'animate-spin' : ''} />Refresh</button>
      </div>
      {hasFilters && <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500"><span>{totalProducts} matching {totalProducts === 1 ? 'product' : 'products'}</span><button type="button" onClick={resetFilters} className="font-medium text-blue-700">Clear filters</button></div>}
    </section>
    {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"><span>{notice}</span><button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')} className="p-1"><FaTimes /></button></div>}
    <section aria-label="Product catalog" aria-busy={loading} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><h2 className="!text-sm">Catalog <span className="ml-2 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-normal text-slate-500">{totalProducts}</span></h2><p className="text-[11px] text-slate-500">Manage homepage placements directly in the list</p></div>
      {loading && !products.length ? <div role="status" className="space-y-4 p-5">{[1,2,3,4].map(item => <div key={item} className="h-16 animate-pulse rounded-lg bg-slate-50" />)}<span className="sr-only">Loading products…</span></div> : !products.length ? <div className="px-6 py-14 text-center"><FaImage aria-hidden="true" className="mx-auto mb-4 h-8 w-8 text-slate-300" /><h3>{hasFilters ? 'No matching products' : error ? 'Products are unavailable' : 'Build your product catalog'}</h3><p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">{hasFilters ? 'Try a different search or clear the filters.' : error ? 'Refresh the list to try again.' : 'Add your first product with a name, category, description, and main photo.'}</p><button type="button" className="admin-button mt-5" onClick={hasFilters ? resetFilters : error ? () => loadProducts() : () => openEditor()}>{hasFilters ? 'Clear filters' : error ? 'Try again' : 'Add Product'}</button></div> : <>
        <div className="hidden overflow-x-auto lg:block"><table className="w-full text-left"><thead><tr><th scope="col">Product</th><th scope="col">Visibility</th><th scope="col">Homepage placement</th><th scope="col" className="text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{products.map(product => <tr key={product._id}><td><div className="flex items-center gap-4"><div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50"><OptimizedImage src={product.image || ''} alt={product.name} size="thumbnail" className="h-14 w-14 object-contain" /></div><div className="min-w-0 max-w-sm"><button type="button" onClick={() => openEditor(product)} className="text-left !font-medium text-slate-800 hover:text-blue-700">{product.name}</button><p className="mt-1 text-xs text-slate-500">{[product.category || 'Uncategorized', product.subcategory].filter(Boolean).join(' / ')}</p></div></div></td><td><span className={`product-visibility ${product.isAvailable === false ? 'is-hidden' : ''}`}><span aria-hidden="true" />{product.isAvailable === false ? 'Hidden' : 'Visible'}</span></td><td>{renderPlacements(product)}</td><td><div className="flex justify-end">{renderActions(product)}</div></td></tr>)}</tbody></table></div>
        <div className="divide-y divide-slate-100 lg:hidden">{products.map(product => <article key={product._id} className="space-y-4 p-4"><div className="flex items-start gap-3"><OptimizedImage src={product.image || ''} alt={product.name} size="thumbnail" className="h-16 w-16 shrink-0 rounded-lg border border-slate-100 object-contain" /><div className="min-w-0 flex-1"><button type="button" onClick={() => openEditor(product)} className="break-words text-left !font-medium text-slate-800">{product.name}</button><p className="mt-1 text-xs text-slate-500">{[product.category || 'Uncategorized', product.subcategory].filter(Boolean).join(' / ')}</p><span className={`product-visibility mt-2 ${product.isAvailable === false ? 'is-hidden' : ''}`}><span aria-hidden="true" />{product.isAvailable === false ? 'Hidden' : 'Visible'}</span></div></div><div><p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-slate-400">Homepage placement</p>{renderPlacements(product)}</div><div className="flex justify-end border-t border-slate-100 pt-3">{renderActions(product)}</div></article>)}</div>
      </>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500"><p>{totalProducts ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, totalProducts)} of ${totalProducts} products` : '0 products'}</p><nav aria-label="Product pagination" className="flex items-center gap-2"><button className="admin-button" type="button" disabled={page === 1 || loading} onClick={() => setPage(value => value - 1)}>Previous</button><span className="px-1 text-[11px]">{page} / {totalPages}</span><button className="admin-button" type="button" disabled={page >= totalPages || loading} onClick={() => setPage(value => value + 1)}>Next</button></nav></div>
    </section>
    {deleteTarget && <AdminDialog label="Delete product" onClose={() => { if (!pendingIds.has(deleteTarget._id)) setDeleteTarget(null); }}><div className="w-full max-w-md rounded-xl bg-white p-6"><h2>Delete this product?</h2><p className="mt-3 break-words text-sm leading-6 text-slate-500">“{deleteTarget.name}” will be removed from the catalog. This cannot be undone.</p>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<div className="mt-6 flex justify-end gap-3"><button className="admin-button" disabled={pendingIds.has(deleteTarget._id)} onClick={() => setDeleteTarget(null)}>Cancel</button><button className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white" disabled={pendingIds.has(deleteTarget._id)} onClick={deleteProduct}>{pendingIds.has(deleteTarget._id) ? 'Deleting…' : 'Delete product'}</button></div></div></AdminDialog>}
    {isModalOpen && <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" tabIndex={-1} onClick={event => { if (event.target === event.currentTarget) requestClose(); }} className="admin-product-dialog fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm"><div className="admin-product-drawer flex w-full flex-col overflow-hidden bg-white shadow-2xl"><header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-5 py-4"><div className="min-w-0"><p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Product catalog</p><h2 id="product-dialog-title" className="mt-1 !text-lg">{confirmDiscard ? 'Discard your changes?' : editingProduct ? 'Edit product' : 'New product'}</h2><p className="mt-1 text-xs text-slate-500">{confirmDiscard ? 'Your unsaved work will be lost.' : 'Start with the essentials. Other details can be added later.'}</p></div><button type="button" onClick={requestClose} disabled={editorState.saving} className="admin-icon-button" aria-label="Close product form"><FaTimes /></button></header><div hidden={confirmDiscard} onFocusCapture={event => { if ((event.target as HTMLElement).matches('input,select,textarea')) lastFieldRef.current = event.target as HTMLElement; }} className="flex min-h-0 flex-1 flex-col"><ProductFormEnhanced product={editingProduct} onStateChange={setEditorState} onSave={() => { closeEditor(); setNotice(editingProduct ? 'Product updated.' : 'Product created.'); loadProducts(); }} onCancel={requestClose} /></div>{confirmDiscard && <div className="p-6"><p className="text-sm leading-6 text-slate-500">Keep editing to finish this product, or discard the changes to return to the catalog.</p><div className="mt-6 flex flex-wrap justify-end gap-3"><button ref={keepEditingRef} className="admin-button" onClick={resumeEditing}>Keep editing</button><button className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white" onClick={closeEditor}>Discard changes</button></div></div>}</div></div>}
  </div>;
}
