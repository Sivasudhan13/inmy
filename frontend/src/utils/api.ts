export interface EnquiryPayload {
  source: string;
  category: string;
  audience: 'college' | 'student' | 'business' | 'general';
  name: string;
  organization?: string;
  designation?: string;
  city?: string;
  contact: string;
  program?: string;
  courseSelected?: string;
  batchSize?: string;
  preferredSchedule?: string;
  message?: string;
}

export interface EnquiryRecord extends EnquiryPayload {
  id: string;
  status: 'new' | 'reviewed' | 'contacted';
  createdAt: string;
}

export interface AnalyticsSummary {
  todayCount: number;
  monthCount: number;
  totalCount: number;
  monthKey: string;
  dayKey: string;
  last7Days: { date: string; label: string; count: number }[];
  topPages: { page: string; count: number }[];
}

export interface SeoRouteMeta {
  title: string;
  description: string;
  keywords?: string;
}

export interface SeoConfig {
  siteName: string;
  siteUrl: string;
  defaultKeywords: string;
  routes: Record<string, SeoRouteMeta>;
}

const TOKEN_KEY = 'inmy_admin_token';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const LEAD_EVENT_TYPES = [
  'phone_cta',
  'email_cta',
  'whatsapp_cta',
  'service_enquiry',
  'contact_form_submitted',
  'contact_form_failed',
  'project_enquiry',
  'blog_share',
] as const;
export type LeadEventType = (typeof LEAD_EVENT_TYPES)[number];
export async function trackLeadEvent(type: string, detail = ''): Promise<void> {
  if (!LEAD_EVENT_TYPES.includes(type as (typeof LEAD_EVENT_TYPES)[number])) {
    return;
  }
  try {
    await fetch(`${API_BASE}/api/analytics/lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, detail, page: window.location.pathname }),
    });
  } catch {
    // Conversion logging is best-effort by design.
  }
}

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function trackPageVisit(path: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    });
  } catch {
    // Silent fallback if backend isn't running
  }
}

export async function submitEnquiry(
  payload: EnquiryPayload
): Promise<{ ok: boolean; enquiry?: EnquiryRecord }> {
  const res = await fetch(`${API_BASE}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to submit enquiry');
  }
  return res.json();
}

export async function fetchSeoConfig(): Promise<SeoConfig | null> {
  try {
    const res = await fetch(`${API_BASE}/api/seo`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function adminLogin(
  username: string,
  password: string
): Promise<{ token: string; user: string }> {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    throw new Error('Invalid username or password');
  }
  return res.json();
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/analytics/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  return res.json();
}

export async function fetchEnquiries(): Promise<EnquiryRecord[]> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enquiries`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.enquiries || [];
}

export async function updateEnquiryStatus(
  id: string,
  status: 'new' | 'reviewed' | 'contacted'
): Promise<EnquiryRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enquiries/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update');
  const data = await res.json();
  return data.enquiry;
}

export async function deleteEnquiry(id: string): Promise<void> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enquiries/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete');
}

export interface CertificateRecord {
  id: string;
  certNumber: string;
  recipientName: string;
  collegeOrOrg: string;
  programType: string;
  courseOrTrack: string;
  duration: string;
  issueDate: string;
  status: 'active' | 'revoked';
  createdAt: string;
}

export async function verifyCertificate(certNumber: string): Promise<{
  valid: boolean;
  status?: 'active' | 'revoked';
  certificate?: CertificateRecord;
}> {
  const res = await fetch(
    `/api/certificates/verify/${encodeURIComponent(certNumber.trim())}`
  );
  if (!res.ok) throw new Error('Verification failed');
  return res.json();
}

export async function saveSeoConfig(seo: SeoConfig): Promise<SeoConfig> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/seo`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(seo),
  });
  if (!res.ok) throw new Error('Failed to save SEO');
  const data = await res.json();
  return data.seo;
}
