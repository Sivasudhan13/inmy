import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  FileCheck2,
  Globe,
  Inbox,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import {
  adminLogin,
  AnalyticsSummary,
  CertificateRecord,
  createEnrollment,
  createMou,
  deleteCertificate,
  deleteEnquiry,
  deleteEnrollment,
  deleteMou,
  EnquiryRecord,
  EnrollmentRecord,
  fetchAnalyticsSummary,
  fetchCertificates,
  fetchEnquiries,
  fetchEnrollments,
  fetchMous,
  fetchSeoConfig,
  getAdminToken,
  issueCertificate,
  MouRecord,
  saveSeoConfig,
  SeoConfig,
  setAdminToken,
  updateCertificateStatus,
  updateEnquiryStatus,
  updateEnrollment,
  updateMouStatus,
} from '../utils/api';
import { IntentMeshPage } from './IntentMeshPage';

type AdminTab = 'overview' | 'mous_courses' | 'certificates' | 'seo' | 'intentmesh';
type EnquiryFilter = 'all' | 'college' | 'student' | 'business';

export const AdminPage: React.FC = () => {
  const [token, setToken] = useState<string | null>(() => getAdminToken());
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [filter, setFilter] = useState<EnquiryFilter>('all');
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);

  const [seo, setSeo] = useState<SeoConfig | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<string>('/');
  const [seoSavedMsg, setSeoSavedMsg] = useState<string | null>(null);

  // Certificates Registry State
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [certSearch, setCertSearch] = useState('');
  const [certRecipient, setCertRecipient] = useState('');
  const [certCollege, setCertCollege] = useState('');
  const [certProgram, setCertProgram] = useState('Work-From-Home Internship');
  const [certCourse, setCertCourse] = useState('Full-Stack Web Development');
  const [certDuration, setCertDuration] = useState('4 Weeks');
  const [certIssueDate, setCertIssueDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [certCustomId, setCertCustomId] = useState('');
  const [certMsg, setCertMsg] = useState<string | null>(null);

  // Signed MoUs State
  const [mous, setMous] = useState<MouRecord[]>([]);
  const [mouCollege, setMouCollege] = useState('');
  const [mouCity, setMouCity] = useState('');
  const [mouTpo, setMouTpo] = useState('');
  const [mouContact, setMouContact] = useState('');
  const [mouProgram, setMouProgram] = useState('Campus Placement Training');
  const [mouBatch, setMouBatch] = useState('60–120 Students');
  const [mouSignedDate, setMouSignedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [mouValidUntil, setMouValidUntil] = useState('');
  const [mouNotes, setMouNotes] = useState('');
  const [mouMsg, setMouMsg] = useState<string | null>(null);

  // Student Course & WFH Enrollments State
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [enrStudent, setEnrStudent] = useState('');
  const [enrCollege, setEnrCollege] = useState('');
  const [enrContact, setEnrContact] = useState('');
  const [enrTrack, setEnrTrack] = useState('Course Enrollment');
  const [enrCourse, setEnrCourse] = useState('Full-Stack Web Development');
  const [enrBatch, setEnrBatch] = useState('Batch 2026');
  const [enrFeeStatus, setEnrFeeStatus] = useState<'paid' | 'pending'>('paid');
  const [enrMsg, setEnrMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [summary, list, seoData, certList, mouList, enrList] = await Promise.all([
        fetchAnalyticsSummary(),
        fetchEnquiries(),
        fetchSeoConfig(),
        fetchCertificates(),
        fetchMous(),
        fetchEnrollments(),
      ]);
      setAnalytics(summary);
      setEnquiries(list);
      setCertificates(certList);
      setMous(mouList);
      setEnrollments(enrList);
      if (seoData) setSeo(seoData);
    } catch {
      setAdminToken(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await adminLogin(username, password);
      setAdminToken(res.token);
      setToken(res.token);
    } catch {
      setLoginError('Invalid credentials or backend server is not running on port 4000.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setToken(null);
  };

  const handleStatusChange = async (
    id: string,
    status: 'new' | 'reviewed' | 'contacted'
  ) => {
    const updated = await updateEnquiryStatus(id, status);
    setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
    if (selectedEnquiry?.id === id) setSelectedEnquiry(updated);
  };

  const handleDelete = async (id: string) => {
    await deleteEnquiry(id);
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seo) return;
    setSeoSavedMsg(null);
    const saved = await saveSeoConfig(seo);
    setSeo(saved);
    setSeoSavedMsg('SEO settings saved to backend & active immediately across the site!');
  };

  if (!token) {
    return (
      <main className="min-h-[80vh] bg-[#F7F7F9] flex items-center justify-center px-5 py-16">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-3xl border border-[#E9E9EC] bg-white p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#0B0B0D]">
                INMY Admin Dashboard
              </h1>
              <p className="text-xs text-[#6B6870]">
                Sign in to view visitors, enquiries &amp; SEO settings
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
              Admin Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
            />
          </div>

          {loginError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {loginError}
            </div>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold py-3 transition-colors"
          >
            {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </main>
    );
  }

  const filteredEnquiries = enquiries.filter((item) =>
    filter === 'all' ? true : item.audience === filter
  );
  const newCount = enquiries.filter((e) => e.status === 'new').length;
  const maxDayCount = Math.max(
    1,
    ...(analytics?.last7Days.map((d) => d.count) || [1])
  );
  const activeRouteMeta = seo?.routes[selectedRoute];

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-[#0B0B0D] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
              INMY Solutions · Control Center
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] mt-1">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full bg-white border border-[#E9E9EC] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-[#0B0B0D] text-white'
                    : 'text-[#6B6870] hover:text-[#0B0B0D]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Enquiries ({enquiries.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('mous_courses')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'mous_courses'
                    ? 'bg-[#9C2FF1] text-white'
                    : 'text-[#6B6870] hover:text-[#0B0B0D]'
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>MoUs &amp; Courses ({mous.length + enrollments.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('certificates')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'certificates'
                    ? 'bg-[#0B0B0D] text-white'
                    : 'text-[#6B6870] hover:text-[#0B0B0D]'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Certificates ({certificates.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('seo')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'seo'
                    ? 'bg-[#0B0B0D] text-white'
                    : 'text-[#6B6870] hover:text-[#0B0B0D]'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>SEO</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('intentmesh')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'intentmesh'
                    ? 'bg-gradient-to-r from-[#352673] to-[#9C2FF1] text-white'
                    : 'text-[#6B6870] hover:text-[#0B0B0D]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>IntentMesh</span>
              </button>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-white hover:border-[#9C2FF1] px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-white hover:bg-red-50 hover:text-red-700 px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B6870]">
              <span>Today&apos;s Views</span>
              <Eye className="w-4 h-4 text-[#9C2FF1]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[#0B0B0D]">
              {analytics?.todayCount ?? 0}
            </div>
            <div className="mt-1 text-[11px] text-[#9A9BA1]">
              {analytics?.dayKey || 'Today'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B6870]">
              <span>This Month Views</span>
              <Calendar className="w-4 h-4 text-[#9C2FF1]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[#0B0B0D]">
              {analytics?.monthCount ?? 0}
            </div>
            <div className="mt-1 text-[11px] text-[#9A9BA1]">
              {analytics?.monthKey || 'Current Month'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B6870]">
              <span>Total App Views</span>
              <TrendingUp className="w-4 h-4 text-[#9C2FF1]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[#0B0B0D]">
              {analytics?.totalCount ?? 0}
            </div>
            <div className="mt-1 text-[11px] text-[#9A9BA1]">All-time visits</div>
          </div>

          <div className="rounded-2xl border border-[#9C2FF1]/35 bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B6870]">
              <span>Total Enquiries</span>
              <Inbox className="w-4 h-4 text-[#9C2FF1]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[#0B0B0D]">
              {enquiries.length}
            </div>
            <div className="mt-1 text-[11px] font-bold text-[#9C2FF1]">
              {newCount} New / Pending
            </div>
          </div>
        </div>

        {activeTab === 'overview' ? (
          <>
            {/* 7-Day Visitor Chart + Top Pages */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-3xl border border-[#E9E9EC] bg-white p-6">
                <h2 className="font-display text-base font-extrabold text-[#0B0B0D] mb-4">
                  Last 7 Days Visitor Trend
                </h2>
                <div className="h-44 flex items-end gap-3 pt-4">
                  {(analytics?.last7Days || []).map((day) => {
                    const pct = Math.max(8, Math.round((day.count / maxDayCount) * 100));
                    return (
                      <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                        <span className="text-[11px] font-bold text-[#0B0B0D]">
                          {day.count}
                        </span>
                        <div className="w-full max-w-[44px] h-28 bg-[#F7F7F9] rounded-xl flex items-end overflow-hidden">
                          <div
                            style={{ height: `${pct}%` }}
                            className="w-full bg-gradient-to-t from-[#352673] to-[#9C2FF1] rounded-xl transition-all"
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#6B6870]">
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-[#E9E9EC] bg-white p-6">
                <h2 className="font-display text-base font-extrabold text-[#0B0B0D] mb-4">
                  Top Visited Pages
                </h2>
                <div className="space-y-3">
                  {(analytics?.topPages || []).slice(0, 6).map((p) => (
                    <div key={p.page} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0B0B0D] truncate max-w-[180px]">
                        {p.page === '/' ? 'Home (/)' : p.page}
                      </span>
                      <span className="rounded-full bg-[#F5EEFF] text-[#352673] font-bold px-2.5 py-0.5">
                        {p.count}
                      </span>
                    </div>
                  ))}
                  {(!analytics?.topPages || analytics.topPages.length === 0) && (
                    <p className="text-xs text-[#9A9BA1]">No page views recorded yet.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Enquiries List & Inspector */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-3xl border border-[#E9E9EC] bg-white p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <h2 className="font-display text-lg font-extrabold text-[#0B0B0D]">
                    All Enquiries ({filteredEnquiries.length})
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'college', label: 'Colleges' },
                        { id: 'student', label: 'Students' },
                        { id: 'business', label: 'Contact' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilter(f.id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          filter === f.id
                            ? 'bg-[#9C2FF1] text-white'
                            : 'bg-[#F7F7F9] text-[#6B6870] hover:text-[#0B0B0D]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {filteredEnquiries.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedEnquiry(item)}
                      className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                        selectedEnquiry?.id === item.id
                          ? 'border-[#9C2FF1] bg-[#F5EEFF]/40'
                          : 'border-[#E9E9EC] bg-[#F7F7F9] hover:border-[#9C2FF1]/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-white border border-[#E9E9EC] flex items-center justify-center text-[#9C2FF1]">
                            {item.audience === 'college' ? (
                              <Building2 className="w-4 h-4" />
                            ) : (
                              <Users className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-extrabold text-[#0B0B0D]">
                              {item.organization ? `${item.organization} · ${item.name}` : item.name}
                            </div>
                            <div className="text-[11px] text-[#6B6870]">
                              {item.category}
                              {item.courseSelected ? ` · ${item.courseSelected}` : ''}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            item.status === 'new'
                              ? 'bg-[#9C2FF1] text-white'
                              : item.status === 'reviewed'
                              ? 'bg-[#F3E6FC] text-[#352673]'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-[#9A9BA1]">
                        <span>{item.contact}</span>
                        <span>{new Date(item.createdAt).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}

                  {filteredEnquiries.length === 0 && (
                    <div className="py-12 text-center text-sm text-[#9A9BA1]">
                      No enquiries found for this filter yet.
                    </div>
                  )}
                </div>
              </div>

              {/* Enquiry Detail Inspector */}
              <div className="rounded-3xl border border-[#E9E9EC] bg-white p-6">
                <h2 className="font-display text-base font-extrabold text-[#0B0B0D] mb-4">
                  Enquiry Details
                </h2>
                {selectedEnquiry ? (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl bg-[#F7F7F9] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#9A9BA1]">ID</div>
                      <div className="font-bold text-[#0B0B0D] mt-0.5">{selectedEnquiry.id}</div>
                    </div>
                    <div>
                      <span className="font-bold text-[#6B6870]">Name:</span>{' '}
                      <span className="text-[#0B0B0D] font-semibold">{selectedEnquiry.name}</span>
                    </div>
                    {selectedEnquiry.organization && (
                      <div>
                        <span className="font-bold text-[#6B6870]">College / Org:</span>{' '}
                        <span className="text-[#0B0B0D] font-semibold">
                          {selectedEnquiry.organization}
                          {selectedEnquiry.city ? ` (${selectedEnquiry.city})` : ''}
                        </span>
                      </div>
                    )}
                    {selectedEnquiry.designation && (
                      <div>
                        <span className="font-bold text-[#6B6870]">Designation:</span>{' '}
                        <span>{selectedEnquiry.designation}</span>
                      </div>
                    )}
                    <div>
                      <span className="font-bold text-[#6B6870]">Contact:</span>{' '}
                      <span className="text-[#9C2FF1] font-semibold">{selectedEnquiry.contact}</span>
                    </div>
                    {selectedEnquiry.program && (
                      <div>
                        <span className="font-bold text-[#6B6870]">Program:</span>{' '}
                        <span>{selectedEnquiry.program}</span>
                      </div>
                    )}
                    {selectedEnquiry.courseSelected && (
                      <div>
                        <span className="font-bold text-[#6B6870]">Selected Course:</span>{' '}
                        <span className="font-semibold text-[#352673]">
                          {selectedEnquiry.courseSelected}
                        </span>
                      </div>
                    )}
                    {selectedEnquiry.batchSize && (
                      <div>
                        <span className="font-bold text-[#6B6870]">Batch Size:</span>{' '}
                        <span>{selectedEnquiry.batchSize}</span>
                      </div>
                    )}
                    {selectedEnquiry.preferredSchedule && (
                      <div>
                        <span className="font-bold text-[#6B6870]">Schedule:</span>{' '}
                        <span>{selectedEnquiry.preferredSchedule}</span>
                      </div>
                    )}
                    {selectedEnquiry.message && (
                      <div className="rounded-xl bg-[#F7F7F9] p-3">
                        <div className="text-[10px] font-bold uppercase text-[#9A9BA1] mb-1">
                          Notes / Message
                        </div>
                        <p className="text-[#0B0B0D] leading-relaxed">{selectedEnquiry.message}</p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#E9E9EC] space-y-2">
                      <div className="text-[10px] font-bold uppercase text-[#6B6870]">
                        Quick Actions
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {selectedEnquiry.audience === 'college' && (
                          <button
                            type="button"
                            onClick={() => {
                              setMouCollege(selectedEnquiry.organization || '');
                              setMouCity(selectedEnquiry.city || '');
                              setMouTpo(selectedEnquiry.name || '');
                              setMouContact(selectedEnquiry.contact || '');
                              setMouProgram(selectedEnquiry.program || 'Campus Placement Training');
                              setMouBatch(selectedEnquiry.batchSize || '60–120 Students');
                              setMouNotes(selectedEnquiry.message || '');
                              setActiveTab('mous_courses');
                            }}
                            className="w-full rounded-lg bg-[#F5EEFF] hover:bg-[#9C2FF1] text-[#352673] hover:text-white py-2 text-[11px] font-bold transition-colors"
                          >
                            Convert to Signed MoU →
                          </button>
                        )}
                        {selectedEnquiry.audience === 'student' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEnrStudent(selectedEnquiry.name || '');
                              setEnrCollege(selectedEnquiry.organization || '');
                              setEnrContact(selectedEnquiry.contact || '');
                              setEnrTrack(selectedEnquiry.program || 'Course Enrollment');
                              setEnrCourse(
                                selectedEnquiry.courseSelected || 'Full-Stack Web Development'
                              );
                              setActiveTab('mous_courses');
                            }}
                            className="w-full rounded-lg bg-[#F5EEFF] hover:bg-[#9C2FF1] text-[#352673] hover:text-white py-2 text-[11px] font-bold transition-colors"
                          >
                            Enroll Student in Course / WFH →
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setCertRecipient(
                              selectedEnquiry.audience === 'college'
                                ? selectedEnquiry.organization || selectedEnquiry.name
                                : selectedEnquiry.name
                            );
                            setCertCollege(selectedEnquiry.organization || '');
                            setCertProgram(selectedEnquiry.program || 'Work-From-Home Internship');
                            setCertCourse(
                              selectedEnquiry.courseSelected || 'Full-Stack Web Development'
                            );
                            setActiveTab('certificates');
                          }}
                          className="w-full rounded-lg border border-[#E9E9EC] hover:border-[#9C2FF1] text-[#0B0B0D] py-2 text-[11px] font-bold transition-colors"
                        >
                          Issue Certificate →
                        </button>
                      </div>

                      <div className="text-[10px] font-bold uppercase text-[#6B6870] pt-2">
                        Update Status
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['new', 'reviewed', 'contacted'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleStatusChange(selectedEnquiry.id, st)}
                            className={`rounded-lg py-1.5 text-[11px] font-bold capitalize transition-colors ${
                              selectedEnquiry.status === st
                                ? 'bg-[#0B0B0D] text-white'
                                : 'bg-[#F7F7F9] text-[#6B6870] hover:bg-[#F5EEFF]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(selectedEnquiry.id)}
                        className="w-full mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 py-2 text-xs font-semibold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Enquiry</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#9A9BA1]">
                    Click any enquiry from the list to view full college/student details and update its status.
                  </p>
                )}
              </div>
            </div>
          </>
        ) : activeTab === 'mous_courses' ? (
          /* TAB 2: SIGNED COLLEGE MoUs & STUDENT COURSE ENROLLMENTS */
          <div className="space-y-8">
            {/* Section A: College Signed MoUs */}
            <div className="grid lg:grid-cols-3 gap-6 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setMouMsg(null);
                  const created = await createMou({
                    collegeName: mouCollege,
                    city: mouCity,
                    tpoName: mouTpo,
                    contact: mouContact,
                    programScope: mouProgram,
                    batchSize: mouBatch,
                    signedDate: mouSignedDate,
                    validUntil: mouValidUntil,
                    notes: mouNotes,
                    status: 'signed',
                  });
                  setMous((prev) => [created, ...prev]);
                  setMouCollege('');
                  setMouCity('');
                  setMouTpo('');
                  setMouContact('');
                  setMouNotes('');
                  setMouMsg(`MoU Saved: ${created.mouNumber}`);
                }}
                className="rounded-3xl border border-[#E9E9EC] bg-white p-6 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-[#9C2FF1]" />
                  <h2 className="font-display text-base font-extrabold text-[#0B0B0D]">
                    Record Signed College MoU
                  </h2>
                </div>
                <input
                  type="text"
                  required
                  value={mouCollege}
                  onChange={(e) => setMouCollege(e.target.value)}
                  placeholder="College Name *"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={mouCity}
                    onChange={(e) => setMouCity(e.target.value)}
                    placeholder="City / District"
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={mouTpo}
                    onChange={(e) => setMouTpo(e.target.value)}
                    placeholder="TPO / HOD Name *"
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={mouContact}
                  onChange={(e) => setMouContact(e.target.value)}
                  placeholder="Phone / Official Email *"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={mouProgram}
                    onChange={(e) => setMouProgram(e.target.value)}
                    placeholder="Program Scope"
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={mouBatch}
                    onChange={(e) => setMouBatch(e.target.value)}
                    placeholder="Batch Size"
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#6B6870] mb-1">
                      Signed Date
                    </label>
                    <input
                      type="date"
                      value={mouSignedDate}
                      onChange={(e) => setMouSignedDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#6B6870] mb-1">
                      Valid Until
                    </label>
                    <input
                      type="text"
                      value={mouValidUntil}
                      onChange={(e) => setMouValidUntil(e.target.value)}
                      placeholder="e.g. Dec 2027"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={mouNotes}
                  onChange={(e) => setMouNotes(e.target.value)}
                  placeholder="MoU terms / notes..."
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                />
                {mouMsg && (
                  <div className="rounded-xl bg-[#F3E6FC] text-[#352673] px-3 py-2 text-xs font-semibold">
                    {mouMsg}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold py-2.5 transition-colors"
                >
                  Save Signed MoU
                </button>
              </form>

              <div className="lg:col-span-2 rounded-3xl border border-[#E9E9EC] bg-white p-6">
                <h2 className="font-display text-lg font-extrabold text-[#0B0B0D] mb-4">
                  Signed College MoUs ({mous.length})
                </h2>
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {mous.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#9C2FF1]">
                            {m.mouNumber}
                          </span>
                          <span className="rounded-full bg-[#F3E6FC] text-[#352673] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                            {m.status}
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-[#0B0B0D] mt-1">
                          {m.collegeName} {m.city ? `(${m.city})` : ''}
                        </div>
                        <div className="text-[11px] text-[#6B6870]">
                          TPO: {m.tpoName} · {m.contact} · {m.programScope} ({m.batchSize}) · Signed {m.signedDate}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(['signed', 'active', 'expired'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={async () => {
                              const updated = await updateMouStatus(m.id, st);
                              setMous((prev) =>
                                prev.map((item) => (item.id === m.id ? updated : item))
                              );
                            }}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                              m.status === st
                                ? 'bg-[#0B0B0D] text-white'
                                : 'bg-white border border-[#E9E9EC] text-[#6B6870]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteMou(m.id);
                            setMous((prev) => prev.filter((item) => item.id !== m.id));
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {mous.length === 0 && (
                    <p className="text-xs text-[#9A9BA1] py-8 text-center">
                      No signed MoUs recorded yet. Convert a college enquiry or add one on the left.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Section B: Student Course & WFH Internship Enrollments */}
            <div className="grid lg:grid-cols-3 gap-6 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setEnrMsg(null);
                  const created = await createEnrollment({
                    studentName: enrStudent,
                    collegeAndYear: enrCollege,
                    contact: enrContact,
                    track: enrTrack,
                    courseName: enrCourse,
                    batchName: enrBatch,
                    feeStatus: enrFeeStatus,
                  });
                  setEnrollments((prev) => [created, ...prev]);
                  setEnrStudent('');
                  setEnrCollege('');
                  setEnrContact('');
                  setEnrMsg(`Enrolled! ID: ${created.enrollmentId}`);
                }}
                className="rounded-3xl border border-[#E9E9EC] bg-white p-6 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#9C2FF1]" />
                  <h2 className="font-display text-base font-extrabold text-[#0B0B0D]">
                    Add Course / WFH Enrollment
                  </h2>
                </div>
                <input
                  type="text"
                  required
                  value={enrStudent}
                  onChange={(e) => setEnrStudent(e.target.value)}
                  placeholder="Student Name *"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={enrCollege}
                  onChange={(e) => setEnrCollege(e.target.value)}
                  placeholder="College & Year *"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={enrContact}
                  onChange={(e) => setEnrContact(e.target.value)}
                  placeholder="Phone / Email *"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs"
                />
                <select
                  value={enrTrack}
                  onChange={(e) => setEnrTrack(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                >
                  <option>Course Enrollment</option>
                  <option>Work-From-Home Internship</option>
                  <option>Course + WFH Internship</option>
                </select>
                <input
                  type="text"
                  required
                  value={enrCourse}
                  onChange={(e) => setEnrCourse(e.target.value)}
                  placeholder="Course / Tech Stack *"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={enrBatch}
                    onChange={(e) => setEnrBatch(e.target.value)}
                    placeholder="Batch Name"
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                  />
                  <select
                    value={enrFeeStatus}
                    onChange={(e) => setEnrFeeStatus(e.target.value as 'paid' | 'pending')}
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-xs"
                  >
                    <option value="paid">Fee: Paid</option>
                    <option value="pending">Fee: Pending</option>
                  </select>
                </div>
                {enrMsg && (
                  <div className="rounded-xl bg-[#F3E6FC] text-[#352673] px-3 py-2 text-xs font-semibold">
                    {enrMsg}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#9C2FF1] hover:bg-[#352673] text-white text-xs font-semibold py-2.5 transition-colors"
                >
                  Enroll Student
                </button>
              </form>

              <div className="lg:col-span-2 rounded-3xl border border-[#E9E9EC] bg-white p-6">
                <h2 className="font-display text-lg font-extrabold text-[#0B0B0D] mb-4">
                  Course &amp; WFH Internship Enrollments ({enrollments.length})
                </h2>
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#9C2FF1]">
                            {enr.enrollmentId}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              enr.feeStatus === 'paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            Fee: {enr.feeStatus}
                          </span>
                          <span className="rounded-full bg-[#F3E6FC] text-[#352673] px-2 py-0.5 text-[10px] font-bold uppercase">
                            {enr.progressStatus}
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-[#0B0B0D] mt-1">
                          {enr.studentName} · <span className="font-semibold text-[#6B6870]">{enr.collegeAndYear}</span>
                        </div>
                        <div className="text-[11px] text-[#6B6870]">
                          {enr.track} — {enr.courseName} ({enr.batchName}) · {enr.contact}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await updateEnrollment(enr.id, {
                              feeStatus: enr.feeStatus === 'paid' ? 'pending' : 'paid',
                            });
                            setEnrollments((prev) =>
                              prev.map((item) => (item.id === enr.id ? updated : item))
                            );
                          }}
                          className="rounded-full border border-[#E9E9EC] bg-white px-2.5 py-1 text-[10px] font-bold"
                        >
                          Toggle Fee
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await updateEnrollment(enr.id, {
                              progressStatus:
                                enr.progressStatus === 'ongoing' ? 'completed' : 'ongoing',
                            });
                            setEnrollments((prev) =>
                              prev.map((item) => (item.id === enr.id ? updated : item))
                            );
                          }}
                          className="rounded-full border border-[#E9E9EC] bg-white px-2.5 py-1 text-[10px] font-bold"
                        >
                          {enr.progressStatus === 'ongoing' ? 'Mark Done' : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteEnrollment(enr.id);
                            setEnrollments((prev) =>
                              prev.filter((item) => item.id !== enr.id)
                            );
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {enrollments.length === 0 && (
                    <p className="text-xs text-[#9A9BA1] py-8 text-center">
                      No course enrollments recorded yet. Convert a student enquiry or add one on the left.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'certificates' ? (
          /* TAB 2: ISSUED CERTIFICATES & VERIFICATION REGISTRY */
          <div className="grid lg:grid-cols-3 gap-6 items-start">
            {/* Issue Certificate Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setCertMsg(null);
                try {
                  const created = await issueCertificate({
                    certNumber: certCustomId || undefined,
                    recipientName: certRecipient,
                    collegeOrOrg: certCollege,
                    programType: certProgram,
                    courseOrTrack: certCourse,
                    duration: certDuration,
                    issueDate: certIssueDate,
                  });
                  setCertificates((prev) => [created, ...prev]);
                  setCertRecipient('');
                  setCertCollege('');
                  setCertCustomId('');
                  setCertMsg(`Issued! Certificate ID: ${created.certNumber}`);
                } catch (err) {
                  setCertMsg(
                    err instanceof Error ? err.message : 'Failed to issue certificate'
                  );
                }
              }}
              className="rounded-3xl border border-[#E9E9EC] bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#9C2FF1]" />
                <h2 className="font-display text-base font-extrabold text-[#0B0B0D]">
                  Issue Official Certificate
                </h2>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Recipient Name *</label>
                <input
                  type="text"
                  required
                  value={certRecipient}
                  onChange={(e) => setCertRecipient(e.target.value)}
                  placeholder="Student or Institution Name"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">College / Organization *</label>
                <input
                  type="text"
                  required
                  value={certCollege}
                  onChange={(e) => setCertCollege(e.target.value)}
                  placeholder="e.g. Kongu Engineering College"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Program Type</label>
                <select
                  value={certProgram}
                  onChange={(e) => setCertProgram(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm"
                >
                  <option>Work-From-Home Internship</option>
                  <option>Course Completion</option>
                  <option>Campus Placement Training</option>
                  <option>College MoU Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Course / Track</label>
                <input
                  type="text"
                  required
                  value={certCourse}
                  onChange={(e) => setCertCourse(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Duration</label>
                  <input
                    type="text"
                    value={certDuration}
                    onChange={(e) => setCertDuration(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={certIssueDate}
                    onChange={(e) => setCertIssueDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Certificate ID (Optional — Auto if blank)
                </label>
                <input
                  type="text"
                  value={certCustomId}
                  onChange={(e) => setCertCustomId(e.target.value)}
                  placeholder="e.g. INMY-CERT-2026-0001"
                  className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm uppercase"
                />
              </div>

              {certMsg && (
                <div className="rounded-xl bg-[#F3E6FC] text-[#352673] px-3.5 py-2 text-xs font-semibold">
                  {certMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold py-2.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Issue &amp; Register Certificate</span>
              </button>
            </form>

            {/* Issued Certificates List */}
            <div className="lg:col-span-2 rounded-3xl border border-[#E9E9EC] bg-white p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <h2 className="font-display text-lg font-extrabold text-[#0B0B0D]">
                  Issued Certificates Registry ({certificates.length})
                </h2>
                <input
                  type="text"
                  value={certSearch}
                  onChange={(e) => setCertSearch(e.target.value)}
                  placeholder="Search by ID, name, or college..."
                  className="rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-4 py-1.5 text-xs focus:outline-none focus:border-[#9C2FF1]"
                />
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {certificates
                  .filter((c) => {
                    const q = certSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      c.certNumber.toLowerCase().includes(q) ||
                      c.recipientName.toLowerCase().includes(q) ||
                      c.collegeOrOrg.toLowerCase().includes(q)
                    );
                  })
                  .map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#9C2FF1]">
                            {c.certNumber}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              c.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {c.status === 'active' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            {c.status}
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-[#0B0B0D] mt-1">
                          {c.recipientName} · <span className="font-semibold text-[#6B6870]">{c.collegeOrOrg}</span>
                        </div>
                        <div className="text-[11px] text-[#6B6870] mt-0.5">
                          {c.programType} — {c.courseOrTrack} ({c.duration || 'N/A'}) · Issued {c.issueDate}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            const next = c.status === 'active' ? 'revoked' : 'active';
                            const updated = await updateCertificateStatus(c.id, next);
                            setCertificates((prev) =>
                              prev.map((item) => (item.id === c.id ? updated : item))
                            );
                          }}
                          className="rounded-full border border-[#E9E9EC] bg-white hover:border-[#9C2FF1] px-3 py-1 text-[11px] font-semibold"
                        >
                          {c.status === 'active' ? 'Revoke' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCertificate(c.id);
                            setCertificates((prev) =>
                              prev.filter((item) => item.id !== c.id)
                            );
                          }}
                          className="rounded-full p-1.5 text-red-600 hover:bg-red-50"
                          aria-label="Delete certificate"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                {certificates.length === 0 && (
                  <div className="py-12 text-center text-sm text-[#9A9BA1]">
                    No certificates issued yet. Use the form on the left to issue your first official INMY certificate ID.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* TAB 3: BACKEND SEO MANAGER */
          seo && (
            <form
              onSubmit={handleSaveSeo}
              className="grid lg:grid-cols-3 gap-6 items-start"
            >
              <div className="lg:col-span-2 rounded-3xl border border-[#E9E9EC] bg-white p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-[#0B0B0D]">
                    Backend-Driven SEO Configuration
                  </h2>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#9C2FF1] hover:bg-[#352673] text-white text-xs font-semibold px-5 py-2.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save &amp; Publish SEO</span>
                  </button>
                </div>

                {seoSavedMsg && (
                  <div className="rounded-xl bg-[#F3E6FC] text-[#352673] px-4 py-2.5 text-xs font-semibold">
                    {seoSavedMsg}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Site Name</label>
                    <input
                      type="text"
                      value={seo.siteName}
                      onChange={(e) => setSeo({ ...seo, siteName: e.target.value })}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Canonical Base URL</label>
                    <input
                      type="text"
                      value={seo.siteUrl}
                      onChange={(e) => setSeo({ ...seo, siteUrl: e.target.value })}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Select Page Route to Edit
                  </label>
                  <select
                    value={selectedRoute}
                    onChange={(e) => setSelectedRoute(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm font-semibold"
                  >
                    {Object.keys(seo.routes).map((r) => (
                      <option key={r} value={r}>
                        {r === '/' ? 'Home (/)' : r}
                      </option>
                    ))}
                  </select>
                </div>

                {activeRouteMeta && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Page Meta Title
                      </label>
                      <input
                        type="text"
                        value={activeRouteMeta.title}
                        onChange={(e) =>
                          setSeo({
                            ...seo,
                            routes: {
                              ...seo.routes,
                              [selectedRoute]: {
                                ...activeRouteMeta,
                                title: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Meta Description
                      </label>
                      <textarea
                        rows={3}
                        value={activeRouteMeta.description}
                        onChange={(e) =>
                          setSeo({
                            ...seo,
                            routes: {
                              ...seo.routes,
                              [selectedRoute]: {
                                ...activeRouteMeta,
                                description: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Target Search Keywords
                      </label>
                      <textarea
                        rows={2}
                        value={activeRouteMeta.keywords}
                        onChange={(e) =>
                          setSeo({
                            ...seo,
                            routes: {
                              ...seo.routes,
                              [selectedRoute]: {
                                ...activeRouteMeta,
                                keywords: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Live Google Search Result & Sitelinks Preview */}
              <div className="rounded-3xl border border-[#E9E9EC] bg-white p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#352673]">
                  <Search className="w-4 h-4 text-[#9C2FF1]" />
                  <span>Google Search Preview</span>
                </div>
                <div className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-4 space-y-1.5">
                  <div className="text-[11px] text-[#6B6870] truncate">
                    {seo.siteUrl}
                    {selectedRoute === '/' ? '' : selectedRoute}
                  </div>
                  <div className="text-sm font-bold text-[#1a0dab] leading-snug">
                    {activeRouteMeta?.title}
                  </div>
                  <p className="text-xs text-[#4d5156] leading-relaxed">
                    {activeRouteMeta?.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E9E9EC]">
                  <div className="text-[11px] font-bold text-[#0B0B0D] mb-2">
                    Indexed Sitelink Sections
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    {[
                      'Services',
                      'INMY Academy',
                      'Innovation R&D',
                      'Our Work',
                      'About Us',
                      'Careers',
                    ].map((s) => (
                      <div
                        key={s}
                        className="rounded-lg bg-[#F5EEFF] text-[#352673] font-semibold px-2.5 py-1.5"
                      >
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          )
        )}
        {/* IntentMesh Tab */}
        {activeTab === 'intentmesh' && (
          <IntentMeshPage />
        )}
      </div>
    </main>
  );
};
