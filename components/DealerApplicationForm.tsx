'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircleIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { buildDealerInquiry, dealerApplicationSchema, type DealerApplication } from '@/lib/dealer';
import { inquiryAPI } from '@/services/api';
import styles from './dealer.module.css';

export default function DealerApplicationForm() {
  const { register, handleSubmit, formState: { errors }, setError, reset } = useForm<DealerApplication>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const submitting = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== 'idle') feedback.current?.focus();
  }, [status]);

  const onSubmit = async (values: DealerApplication) => {
    if (submitting.current) return;
    const parsed = dealerApplicationSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        setError(issue.path[0] as keyof DealerApplication, { message: issue.message }, { shouldFocus: true });
      }
      return;
    }
    submitting.current = true;
    setIsSubmitting(true);
    setStatus('idle');
    try {
      await inquiryAPI.create(buildDealerInquiry(parsed.data));
      setStatus('success');
      reset();
    } catch {
      setStatus('error');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  const fieldError = (name: keyof DealerApplication) => errors[name] ? <p id={`dealer-${name}-error`} className={styles.fieldError}>{errors[name]?.message}</p> : null;
  const fieldProps = (name: keyof DealerApplication) => ({ 'aria-required': name !== 'message', 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `dealer-${name}-error` : undefined });

  return (
    <div className={styles.formCard}>
      <h3 className={styles.formTitle}>Your dealership enquiry</h3>
      <p className={styles.formIntro}>Tell us a little about you and your business. Fields marked * are required.</p>
      {status === 'success' && <div ref={feedback} tabIndex={-1} className={styles.success} role="status"><CheckCircleIcon aria-hidden="true" /><div><strong>Thank you for your interest.</strong><p>Your dealer enquiry has been received. Our team will contact you using the details you shared.</p></div></div>}
      {status === 'error' && <div ref={feedback} tabIndex={-1} className={styles.submitError} role="alert">We couldn’t send your enquiry. Your details are still here—please try again, or use our <a href="/contact">contact page</a>.</div>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Dealer enquiry">
        <fieldset disabled={isSubmitting} className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="dealer-name">Full name *</label>
            <input id="dealer-name" autoComplete="name" maxLength={100} {...fieldProps('name')} {...register('name', { required: 'Enter your full name.' })} />
            {fieldError('name')}
          </div>
          <div className={styles.field}>
            <label htmlFor="dealer-businessName">Business name *</label>
            <input id="dealer-businessName" autoComplete="organization" maxLength={120} {...fieldProps('businessName')} {...register('businessName', { required: 'Enter your business or proposed business name.' })} />
            {fieldError('businessName')}
          </div>
          <div className={styles.field}>
            <label htmlFor="dealer-phone">Phone number *</label>
            <input id="dealer-phone" type="tel" autoComplete="tel" placeholder="e.g. +977 98XXXXXXXX" maxLength={20} {...fieldProps('phone')} {...register('phone', { required: 'Enter your phone number.' })} />
            {fieldError('phone')}
          </div>
          <div className={styles.field}>
            <label htmlFor="dealer-email">Email address *</label>
            <input id="dealer-email" type="email" autoComplete="email" maxLength={255} {...fieldProps('email')} {...register('email', { required: 'Enter your email address.' })} />
            {fieldError('email')}
          </div>
          <div className={styles.field}>
            <label htmlFor="dealer-city">City / municipality *</label>
            <input id="dealer-city" autoComplete="address-level2" maxLength={80} {...fieldProps('city')} {...register('city', { required: 'Enter your city or municipality.' })} />
            {fieldError('city')}
          </div>
          <div className={styles.field}>
            <label htmlFor="dealer-district">District *</label>
            <input id="dealer-district" maxLength={80} {...fieldProps('district')} {...register('district', { required: 'Enter your district.' })} />
            {fieldError('district')}
          </div>
          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="dealer-businessType">Business type *</label>
            <div className={styles.selectWrap}><select id="dealer-businessType" defaultValue="" {...fieldProps('businessType')} {...register('businessType', { required: 'Choose your business type.' })}>
              <option value="" disabled>Select your business type</option>
              {dealerApplicationSchema.shape.businessType.options.map((type) => <option key={type} value={type}>{type}</option>)}
            </select><ChevronDownIcon aria-hidden="true" /></div>
            {fieldError('businessType')}
          </div>
          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="dealer-message">Tell us more <span>(optional)</span></label>
            <textarea id="dealer-message" rows={4} maxLength={1200} placeholder="Your current business, products of interest or plans for your market…" {...fieldProps('message')} {...register('message')} />
            {fieldError('message')}
          </div>
          <div className={styles.fullWidth}>
            <button type="submit" className={styles.primaryButton} disabled={isSubmitting}>{isSubmitting ? 'Sending enquiry…' : 'Send dealer enquiry'}</button>
            <p className={`${styles.formNote} site-caption`}>Our team will use these details to contact you about your dealership enquiry. Submitting an enquiry does not confirm a dealership.</p>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
