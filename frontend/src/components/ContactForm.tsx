import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, Mail } from 'lucide-react';
import { buildContactMailto, ContactEnquiryPayload } from '../utils/mailto';
import { submitEnquiry, trackLeadEvent } from '../utils/api';
import { Button } from './Button';
interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}
type SubmitStatus = 'idle' | 'opening' | 'logged' | 'failed';
const INITIAL_STATE: ContactEnquiryPayload = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  service: '',
  budget: '',
  subject: '',
  message: '',
};
const SERVICE_OPTIONS = [
  'Mobile App Development',
  'Web Development',
  'AI Development',
  'Custom Software Development',
  'Business Automation',
  'Digital Transformation',
  'Startup / MVP Development',
  'E-commerce Development',
  'Other / Not sure yet',
];
const BUDGET_OPTIONS = [
  'Not sure yet',
  'Under ₹50,000',
  '₹50,000 – ₹2,00,000',
  '₹2,00,000 – ₹5,00,000',
  'Above ₹5,00,000',
];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputBase =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder-[#6B6870]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#9C2FF1]/40 focus:border-[#9C2FF1]';
export const ContactForm: React.FC = () => {
  const [form, setForm] = useState<ContactEnquiryPayload>(INITIAL_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Please enter your name.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) {
      nextErrors.subject = 'Please enter a subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message (at least 10 characters).';
    }
    return nextErrors;
  };
  const handleChange = (
    field: keyof ContactEnquiryPayload,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (preparedMailto) setPreparedMailto(null);
    if (status !== 'idle') setStatus('idle');
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    const mailtoUrl = buildContactMailto(form);
    setPreparedMailto(mailtoUrl);
    setStatus('opening');
    submitEnquiry({
      source: 'contact-form',
      category: form.service || form.subject || 'Project / General Enquiry',
      audience: 'business',
      name: form.fullName,
      contact: form.phone ? `${form.email} | ${form.phone}` : form.email,
      program: form.service || form.subject,
      message: [
        `Company: ${form.company || 'Not provided'}`,
        `Budget: ${form.budget || 'Not specified'}`,
        `Subject: ${form.subject}`,
        '',
        form.message,
      ].join('\n'),
    })
      .then(() => {
        setStatus('logged');
        trackLeadEvent('contact_form_submitted', form.service || form.subject).catch(
          () => {}
        );
      })
      .catch(() => {
        // The email handoff still happens; we simply could not log the enquiry
        // server-side, and the user is told that plainly.
        setStatus('failed');
        trackLeadEvent('contact_form_failed', 'backend submission failed').catch(
          () => {}
        );
      });
    window.location.href = mailtoUrl;
  };
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#E9E9EC] bg-white p-6 sm:p-8 shadow-sm space-y-4"
    >
      <div className="pb-2 border-b border-[#E9E9EC]">
        <h3 className="font-display text-xl font-bold text-[#0B0B0D]">
          Send an Enquiry
        </h3>
        <p className="text-xs text-[#6B6870] mt-1">
          Submitting validates your details and opens your default email application to send directly to INMY.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-fullName" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
            Name <span className="text-[#9C2FF1]">*</span>
          </label>
          <input
            id="contact-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder="Your name"
            aria-invalid={Boolean(errors.fullName)}
            className={`${inputBase} ${errors.fullName ? 'border-red-500' : 'border-[#D6D6DA]'}`}
          />
          {errors.fullName && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.fullName}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
            Email <span className="text-[#9C2FF1]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            className={`${inputBase} ${errors.email ? 'border-red-500' : 'border-[#D6D6DA]'}`}
          />
          {errors.email && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.email}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
            Phone <span className="text-[#6B6870] font-normal">(optional)</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+91 …"
            className={`${inputBase} border-[#D6D6DA]`}
          />
        </div>
        <div>
          <label htmlFor="contact-company" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
            Company <span className="text-[#6B6870] font-normal">(optional)</span>
          </label>
          <input
            id="contact-company"
            type="text"
            value={form.company}
            onChange={(e) => handleChange('company', e.target.value)}
            placeholder="Your business name"
            className={`${inputBase} border-[#D6D6DA]`}
          />
        </div>
        <div>
          <label htmlFor="contact-service" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
            Service required
          </label>
          <select
            id="contact-service"
            value={form.service}
            onChange={(e) => handleChange('service', e.target.value)}
            className={`${inputBase} border-[#D6D6DA]`}
          >
            <option value="">Select a service (optional)</option>
            {SERVICE_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="contact-budget" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
            Project budget <span className="text-[#6B6870] font-normal">(optional)</span>
          </label>
          <select
            id="contact-budget"
            value={form.budget}
            onChange={(e) => handleChange('budget', e.target.value)}
            className={`${inputBase} border-[#D6D6DA]`}
          >
            <option value="">Select a range (optional)</option>
            {BUDGET_OPTIONS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
          Subject <span className="text-[#9C2FF1]">*</span>
        </label>
        <input
          id="contact-subject"
          type="text"
          value={form.subject}
          onChange={(e) => handleChange('subject', e.target.value)}
          placeholder="What is this enquiry about?"
          aria-invalid={Boolean(errors.subject)}
          className={`${inputBase} ${errors.subject ? 'border-red-500' : 'border-[#D6D6DA]'}`}
        />
        {errors.subject && (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {errors.subject}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
          Message <span className="text-[#9C2FF1]">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={form.message}
          onChange={(e) => handleChange('message', e.target.value)}
          placeholder="Describe the workflow or product you have in mind."
          aria-invalid={Boolean(errors.message)}
          className={`${inputBase} ${errors.message ? 'border-red-500' : 'border-[#D6D6DA]'}`}
        />
        {errors.message && (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {errors.message}
          </p>
        )}
      </div>
      {status === 'logged' && (
        <p className="inline-flex items-start gap-1.5 text-xs text-green-700" role="status">
          <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          Your email application opened with the enquiry pre-filled, and the enquiry was also logged with the INMY team.
        </p>
      )}
      {status === 'failed' && (
        <p className="inline-flex items-start gap-1.5 text-xs text-amber-700" role="status">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          Your email application opened with the enquiry pre-filled, but we could not log the enquiry in our system — please do send the email so it reaches us.
        </p>
      )}
      {status === 'opening' && (
        <p className="text-xs text-[#6B6870]" role="status">
          Opening your email application with the enquiry pre-filled…
        </p>
      )}
      <div className="pt-1">
        <Button type="submit">Send Enquiry</Button>
      </div>
      {preparedMailto && (
        <p className="text-xs text-[#6B6870]">
          <a
            href={preparedMailto}
            className="inline-flex items-center gap-1 text-[#9C2FF1] hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Re-open the prepared email
          </a>{' '}
          if your mail application did not open. You can also write to us directly at{' '}
          <a
            href="mailto:sivasudhanofficial@gmail.com"
            className="inline-flex items-center gap-1 text-[#9C2FF1] hover:underline"
          >
            <Mail className="w-3.5 h-3.5" />
            sivasudhanofficial@gmail.com
          </a>
          .
        </p>
      )}
    </form>
  );
};
