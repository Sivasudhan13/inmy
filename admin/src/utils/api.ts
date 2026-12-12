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

// ═══════════════════════════════════════════════════════════════════════════
// INMY IntentMesh — Search Intelligence API types & calls
// ═══════════════════════════════════════════════════════════════════════════

export interface KeywordRecord {
  id: string;
  phrase: string;
  intent: 'informational' | 'commercial' | 'transactional' | 'local' | 'navigational' | 'problem-based';
  category: string;
  location: string;
  language: 'en' | 'tanglish' | 'ta';
  page: string;
  priority: 'high' | 'medium' | 'low';
  source: 'seed' | 'manual' | 'search-console' | 'ai-suggestion';
  verified: boolean;
  searchVolume?: number | null;
  difficulty?: number | null;
  notes?: string;
  createdAt: string;
}

export interface ContentOpportunity {
  id: string;
  title: string;
  page: string;
  searchRelevance: number;
  businessRelevance: number;
  demandEvidence: 'high' | 'medium' | 'low';
  competition: 'high' | 'medium' | 'low';
  conversionPotential: number;
  contentUniqueness: number;
  existingCoverage: 'full' | 'partial' | 'none';
  totalScore: number;
  status: 'pending' | 'approved' | 'in-progress' | 'published' | 'rejected';
  source: 'ai-suggestion' | 'manual' | 'search-console';
  createdAt: string;
}

export interface WeeklyTask {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  module: string;
  action: string;
  status: 'pending' | 'in-progress' | 'done' | 'skipped';
  dueDate: string;
}

export interface WeeklyPlan {
  weekOf: string;
  generatedBy: string;
  tasks: WeeklyTask[];
  note: string;
}

export interface TechnicalHealthItem {
  id: string;
  check: string;
  status: 'pass' | 'warning' | 'fail' | 'action-required';
  detail: string;
  verified: boolean;
}

export interface TechnicalHealth {
  lastChecked: string;
  items: TechnicalHealthItem[];
}

export interface CompetitorNote {
  id: string;
  competitor: string;
  finding: string;
  opportunity: string;
  source: string;
  createdAt: string;
}

export interface IntentMeshData {
  keywords: KeywordRecord[];
  contentOpportunities: ContentOpportunity[];
  weeklyPlan: WeeklyPlan;
  technicalHealth: TechnicalHealth;
  competitorNotes: CompetitorNote[];
}

export async function fetchIntentMesh(): Promise<IntentMeshData> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.data;
}

export async function fetchKeywords(): Promise<KeywordRecord[]> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/keywords`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.keywords || [];
}

export async function addKeyword(payload: Partial<KeywordRecord>): Promise<KeywordRecord> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/keywords`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed');
  return data.keyword;
}

export async function deleteKeyword(id: string): Promise<void> {
  const token = getAdminToken();
  await fetch(`${API_BASE}/api/intentmesh/keywords/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchOpportunities(): Promise<ContentOpportunity[]> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/opportunities`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.opportunities || [];
}

export async function updateOpportunityStatus(id: string, status: ContentOpportunity['status']): Promise<ContentOpportunity> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/opportunities/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed');
  return data.opportunity;
}

export async function fetchWeeklyPlan(): Promise<WeeklyPlan> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/weekly-plan`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.weeklyPlan;
}

export async function updateWeeklyTask(taskId: string, status: WeeklyTask['status']): Promise<WeeklyTask> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/weekly-plan/${taskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed');
  return data.task;
}

export async function fetchTechnicalHealth(): Promise<TechnicalHealth> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/technical-health`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = await res.json();
  return data.technicalHealth;
}

export async function updateHealthItem(itemId: string, patch: Partial<TechnicalHealthItem>): Promise<TechnicalHealthItem> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}/api/intentmesh/technical-health/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(patch),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed');
  return data.item;
}
