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
  keywords: string;
}

export interface SeoConfig {
  siteName: string;
  siteUrl: string;
  defaultKeywords: string;
  routes: Record<string, SeoRouteMeta>;
}

const TOKEN_KEY = 'inmy_admin_token';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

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

export async function fetchCertificates(): Promise<CertificateRecord[]> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/certificates`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.certificates || [];
}

export async function issueCertificate(payload: {
  certNumber?: string;
  recipientName: string;
  collegeOrOrg: string;
  programType: string;
  courseOrTrack: string;
  duration: string;
  issueDate: string;
}): Promise<CertificateRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/certificates`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to issue certificate');
  return data.certificate;
}

export async function updateCertificateStatus(
  id: string,
  status: 'active' | 'revoked'
): Promise<CertificateRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/certificates/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update certificate');
  const data = await res.json();
  return data.certificate;
}

export async function deleteCertificate(id: string): Promise<void> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/certificates/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete certificate');
}

export interface MouRecord {
  id: string;
  mouNumber: string;
  collegeName: string;
  city: string;
  tpoName: string;
  contact: string;
  programScope: string;
  batchSize: string;
  signedDate: string;
  validUntil: string;
  status: 'signed' | 'active' | 'expired';
  notes: string;
  createdAt: string;
}

export interface EnrollmentRecord {
  id: string;
  enrollmentId: string;
  studentName: string;
  collegeAndYear: string;
  contact: string;
  track: string;
  courseName: string;
  batchName: string;
  feeStatus: 'paid' | 'pending';
  progressStatus: 'ongoing' | 'completed';
  enrolledDate: string;
  createdAt: string;
}

export async function fetchMous(): Promise<MouRecord[]> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/mous`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.mous || [];
}

export async function createMou(payload: Partial<MouRecord>): Promise<MouRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/mous`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save MoU');
  return data.mou;
}

export async function updateMouStatus(
  id: string,
  status: 'signed' | 'active' | 'expired'
): Promise<MouRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/mous/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update MoU');
  return data.mou;
}

export async function deleteMou(id: string): Promise<void> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/mous/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete MoU');
}

export async function fetchEnrollments(): Promise<EnrollmentRecord[]> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enrollments`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.enrollments || [];
}

export async function createEnrollment(
  payload: Partial<EnrollmentRecord>
): Promise<EnrollmentRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enrollments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save enrollment');
  return data.enrollment;
}

export async function updateEnrollment(
  id: string,
  payload: { feeStatus?: 'paid' | 'pending'; progressStatus?: 'ongoing' | 'completed' }
): Promise<EnrollmentRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enrollments/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update enrollment');
  return data.enrollment;
}

export async function deleteEnrollment(id: string): Promise<void> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/enrollments/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete enrollment');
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
