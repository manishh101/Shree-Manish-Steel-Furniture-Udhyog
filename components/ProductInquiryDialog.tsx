'use client';

import { useEffect, useId, useRef } from 'react';
import ContactForm from './ContactForm';
import type { ProductInquiryContext } from '@/lib/productInquiry';

export default function ProductInquiryDialog({ product, onClose }: { product: ProductInquiryContext; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      className="m-auto w-[calc(100%_-_32px)] max-w-xl max-h-[90svh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/50">
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-xl font-semibold">Product enquiry</h2>
            <p className="mt-2 text-sm text-slate-600">{product.name}</p>
            <p className="mt-1 text-sm text-slate-500">Send your details and our team will get back to you.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close product enquiry" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-xl hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">×</button>
        </div>
        <ContactForm product={product} />
      </div>
    </dialog>
  );
}
