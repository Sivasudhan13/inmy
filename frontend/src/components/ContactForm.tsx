import React, { useState } from 'react';
import { AlertCircle, ExternalLink, Mail } from 'lucide-react';
import { buildContactMailto, ContactEnquiryPayload } from '../utils/mailto';
import { submitEnquiry } from '../utils/api';
import { Button } from './Button';

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const INITIAL_STATE: ContactEnquiryPayload = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactForm: React.FC = () => {
  const [form, setForm] = useState<ContactEnquiryPayload>(INITIAL_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);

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
    submitEnquiry({
      source: 'contact-form',
      category: form.subject || 'Project / General Enquiry',
      audience: 'business',
      name: form.fullName,
      contact: form.phone ? `${form.email} | ${form.phone}` : form.email,
      program: form.subject,
      message: form.message,
    }).catch(() => {});
    window.location.href = mailtoUrl;
  };

  const inputBase =
    'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder-[#6B6870]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#9C2FF1]/40 focus:border-[#9C2FF1]';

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
          <label
            htmlFor="contact-fullName"
            className="block text-xs font-semibold text-[#0B0B0D] mb-1.5"
          >
            Name <span className="text-[#9C2FF1]">*</span>
          </label>
          <input
            id="contact-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder="Your name"
            aria-invalid={Boolean(errors.fullName)}
            className={`${inputBase} ${
              errors.fullName ? 'border-red-500' : 'border-[#D6D6DA]'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-[#0B0B0D] mb-1.5"
          >
            Email <span className="text-[#9C2FF1]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className={`${inputBase} ${
              errors.email ? 'border-red-500' : 'border-[#D6D6DA]'
            }`}
          />
          {errors.email && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold text-[#0B0B0D] mb-1.5"
          >
            Phone <span className="text-[#6B6870] font-normal">(Optional)</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+91 ..."
            className={`${inputBase} border-[#D6D6DA]`}
          />
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-semibold text-[#0B0B0D] mb-1.5"
          >
            Subject <span className="text-[#9C2FF1]">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            value={form.subject}
            onChange={(e) => handleChange('subject', e.target.value)}
            placeholder="Project or collaboration topic"
            aria-invalid={Boolean(errors.subject)}
            className={`${inputBase} ${
              errors.subject ? 'border-red-500' : 'border-[#D6D6DA]'
            }`}
          />
          {errors.subject && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.subject}</span>
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold text-[#0B0B0D] mb-1.5"
        >
          Message <span className="text-[#9C2FF1]">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={form.message}
          onChange={(e) => handleChange('message', e.target.value)}
          placeholder="Tell us about your idea, requirements, or technology challenge..."
          aria-invalid={Boolean(errors.message)}
          className={`${inputBase} resize-y ${
            errors.message ? 'border-red-500' : 'border-[#D6D6DA]'
          }`}
        />
        {errors.message && (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-red-600">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errors.message}</span>
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Button type="submit" variant="primary" size="lg">
          <Mail className="w-4 h-4" />
          <span>Prepare Email Enquiry</span>
        </Button>

        {preparedMailto && (
          <a
            href={preparedMailto}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9C2FF1] hover:underline"
          >
            <span>Open email client manually</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </form>
  );
};
