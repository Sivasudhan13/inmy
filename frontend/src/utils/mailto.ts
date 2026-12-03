import { COMPANY_INFO } from '../data/company';

export function buildCareerMailto(roleTitle: string): string {
  const subject = encodeURIComponent(`INMY Career Application — ${roleTitle}`);
  const body = encodeURIComponent(
    `Hello INMY Team,\n\nI am writing to express my interest in the ${roleTitle} position at INMY.\n\nName:\nPhone:\nPortfolio / GitHub / LinkedIn:\nBrief Introduction:\n\nBest regards,`
  );
  return `mailto:${COMPANY_INFO.contact.email}?subject=${subject}&body=${body}`;
}

export interface ContactEnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export function buildContactMailto(payload: ContactEnquiryPayload): string {
  const subject = encodeURIComponent(
    `INMY Enquiry: ${payload.subject.trim() || 'General Inquiry'}`
  );
  const body = encodeURIComponent(
    [
      `Full Name: ${payload.fullName.trim()}`,
      `Email Address: ${payload.email.trim()}`,
      `Phone Number: ${payload.phone.trim() || 'Not provided'}`,
      `Subject: ${payload.subject.trim()}`,
      '',
      'Message:',
      payload.message.trim(),
    ].join('\n')
  );
  return `mailto:${COMPANY_INFO.contact.email}?subject=${subject}&body=${body}`;
}
