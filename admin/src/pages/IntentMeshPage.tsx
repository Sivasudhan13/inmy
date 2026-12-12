/**
 * INMY IntentMesh — Search Intelligence Dashboard
 * All 10 modules in one admin tab.
 * Labels clearly distinguish: verified data | ai-suggestion | manual | seed
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Globe,
  Lightbulb,
  Link2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  addKeyword,
  ContentOpportunity,
  deleteKeyword,
  fetchKeywords,
  fetchOpportunities,
  fetchTechnicalHealth,
  fetchWeeklyPlan,
  KeywordRecord,
  TechnicalHealth,
  TechnicalHealthItem,
  updateHealthItem,
  updateOpportunityStatus,
  updateWeeklyTask,
  WeeklyPlan,
} from '../utils/api';

// ─── Types ─────────────────────────────────────────────────────────────────────

type IMTab = 'overview' | 'keywords' | 'opportunities' | 'technical' | 'weekly-plan' | 'geo';

// ─── Helpers ───────────────────────────────────────────────────────────────────

function intentBadge(intent: string) {
  const map: Record<string, string> = {
    transactional: 'bg-green-100 text-green-800',
    commercial: 'bg-blue-100 text-blue-800',
    informational: 'bg-purple-100 text-purple-800',
    local: 'bg-orange-100 text-orange-800',
    navigational: 'bg-gray-100 text-gray-700',
    'problem-based': 'bg-yellow-100 text-yellow-800',
  };
  return map[intent] || 'bg-gray-100 text-gray-700';
}

function priorityDot(p: string) {
  if (p === 'high') return 'bg-red-500';
  if (p === 'medium') return 'bg-yellow-400';
  return 'bg-gray-300';
}

function healthIcon(status: TechnicalHealthItem['status']) {
  if (status === 'pass') return <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />;
  if (status === 'warning') return <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0" />;
  if (status === 'fail') return <XCircle className="w-4 h-4 text-red-500 shrink-0" />;
  return <AlertCircle className="w-4 h-4 text-orange-500 shrink-0" />;
}

function taskStatusColor(status: string) {
  if (status === 'done') return 'bg-green-100 text-green-800';
  if (status === 'in-progress') return 'bg-blue-100 text-blue-800';
  if (status === 'skipped') return 'bg-gray-100 text-gray-500';
  return 'bg-[#F3E6FC] text-[#352673]';
}

function opportunityStatusColor(status: string) {
  if (status === 'published') return 'bg-green-100 text-green-800';
  if (status === 'approved') return 'bg-blue-100 text-blue-800';
  if (status === 'in-progress') return 'bg-purple-100 text-purple-800';
  if (status === 'rejected') return 'bg-red-100 text-red-700';
  return 'bg-[#F3E6FC] text-[#352673]';
}

function sourceTag(source: string) {
  if (source === 'ai-suggestion')
    return <span className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-700">AI suggestion</span>;
  if (source === 'search-console')
    return <span className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-green-50 text-green-700">Search Console</span>;
  if (source === 'manual')
    return <span className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700">Manual</span>;
  return <span className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-gray-100 text-gray-600">Seed</span>;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const IntentMeshPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<IMTab>('overview');
  const [loading, setLoading] = useState(false);

  // Keywords
  const [keywords, setKeywords] = useState<KeywordRecord[]>([]);
  const [kwFilter, setKwFilter] = useState('');
  const [kwCatFilter, setKwCatFilter] = useState('all');
  const [kwIntentFilter, setKwIntentFilter] = useState('all');
  const [showAddKw, setShowAddKw] = useState(false);
  const [newKw, setNewKw] = useState({ phrase: '', intent: 'transactional', category: 'mobile-app', location: 'Tamil Nadu', language: 'en', page: '/services/mobile-app-development', priority: 'high', source: 'manual' });

  // Opportunities
  const [opportunities, setOpportunities] = useState<ContentOpportunity[]>([]);
  const [opFilter, setOpFilter] = useState('all');

  // Weekly plan
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan | null>(null);

  // Technical health
  const [health, setHealth] = useState<TechnicalHealth | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [kw, ops, plan, h] = await Promise.all([
        fetchKeywords(),
        fetchOpportunities(),
        fetchWeeklyPlan(),
        fetchTechnicalHealth(),
      ]);
      setKeywords(kw);
      setOpportunities(ops);
      setWeeklyPlan(plan);
      setHealth(h);
    } catch (e) {
      console.error('IntentMesh load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ── Keyword actions ────────────────────────────────────────────────────
  const handleAddKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const kw = await addKeyword(newKw as Partial<KeywordRecord>);
      setKeywords(prev => [kw, ...prev]);
      setNewKw({ phrase: '', intent: 'transactional', category: 'mobile-app', location: 'Tamil Nadu', language: 'en', page: '/services/mobile-app-development', priority: 'high', source: 'manual' });
      setShowAddKw(false);
    } catch {}
  };

  const handleDeleteKeyword = async (id: string) => {
    await deleteKeyword(id);
    setKeywords(prev => prev.filter(k => k.id !== id));
  };

  // ── Opportunity actions ────────────────────────────────────────────────
  const handleOpStatus = async (id: string, status: ContentOpportunity['status']) => {
    const updated = await updateOpportunityStatus(id, status);
    setOpportunities(prev => prev.map(o => o.id === id ? updated : o));
  };

  // ── Task actions ───────────────────────────────────────────────────────
  const handleTaskStatus = async (taskId: string, status: 'pending' | 'in-progress' | 'done' | 'skipped') => {
    const updated = await updateWeeklyTask(taskId, status);
    setWeeklyPlan(prev => prev ? { ...prev, tasks: prev.tasks.map(t => t.id === taskId ? updated : t) } : prev);
  };

  // ── Health actions ─────────────────────────────────────────────────────
  const handleHealthVerify = async (id: string) => {
    const updated = await updateHealthItem(id, { verified: true, status: 'pass' });
    setHealth(prev => prev ? { ...prev, items: prev.items.map(i => i.id === id ? updated : i) } : prev);
  };

  // ── Derived stats ──────────────────────────────────────────────────────
  const highPriorityKw = keywords.filter(k => k.priority === 'high').length;
  const tanglishKw = keywords.filter(k => k.language === 'tanglish').length;
  const pendingOps = opportunities.filter(o => o.status === 'pending').length;
  const healthPassed = health?.items.filter(i => i.status === 'pass').length || 0;
  const healthTotal = health?.items.length || 1;
  const pendingTasks = weeklyPlan?.tasks.filter(t => t.status === 'pending').length || 0;
  const criticalTasks = weeklyPlan?.tasks.filter(t => t.priority === 'critical' && t.status !== 'done').length || 0;

  const filteredKw = keywords.filter(k => {
    const matchText = !kwFilter || k.phrase.toLowerCase().includes(kwFilter.toLowerCase());
    const matchCat = kwCatFilter === 'all' || k.category === kwCatFilter;
    const matchIntent = kwIntentFilter === 'all' || k.intent === kwIntentFilter;
    return matchText && matchCat && matchIntent;
  });

  const filteredOps = opportunities.filter(o => opFilter === 'all' || o.status === opFilter);

  const kwCategories = ['all', ...Array.from(new Set(keywords.map(k => k.category)))];
  const kwIntents = ['all', ...Array.from(new Set(keywords.map(k => k.intent)))];

  const GEO_LOCATIONS = [
    { city: 'Tiruppur', slug: 'tiruppur', page: '/locations/tiruppur', services: 'Mobile App, Software, Web, AI', note: 'HQ city — highest priority. Textile & trading businesses.', status: 'live' },
    { city: 'Coimbatore', slug: 'coimbatore', page: '/locations/coimbatore', services: 'Mobile App, Web, Software, AI', note: 'Industrial & tech hub — engineering companies, healthcare, education.', status: 'live' },
    { city: 'Erode', slug: 'erode', page: '/locations/erode', services: 'Mobile App, Web, Software', note: 'Textile & trading. Retailers and small business focus.', status: 'live' },
    { city: 'Chennai', slug: 'chennai', page: '/locations/chennai', services: 'Mobile App, Web, AI, SaaS', note: 'Largest city. Startups, corporates, healthcare, logistics.', status: 'live' },
  ];

  const TABS: { id: IMTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'keywords', label: `Keywords (${keywords.length})`, icon: Tag },
    { id: 'opportunities', label: `Opportunities (${opportunities.length})`, icon: Lightbulb },
    { id: 'technical', label: 'Technical SEO', icon: Activity },
    { id: 'weekly-plan', label: 'Weekly Plan', icon: CheckCircle2 },
    { id: 'geo', label: 'Geo Intelligence', icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      {/* IntentMesh Header */}
      <div className="rounded-3xl border border-[#9C2FF1]/30 bg-gradient-to-br from-[#F5EEFF] to-white p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-[#9C2FF1]" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">INMY IntentMesh</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#0B0B0D]">Search Intelligence Engine</h2>
            <p className="text-sm text-[#6B6870] mt-1 max-w-xl">
              Search intent research, keyword intelligence, content opportunities, technical SEO monitoring, and weekly action plans — in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white hover:border-[#9C2FF1] px-4 py-2 text-xs font-semibold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Important disclaimer */}
        <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-2.5 text-xs text-yellow-800 leading-relaxed">
          <strong>Data transparency:</strong> Keywords marked <span className="font-bold bg-purple-100 text-purple-700 rounded px-1">AI suggestion</span> are generated recommendations — not verified search volumes. Always confirm with Google Keyword Planner or Search Console before making decisions. <span className="font-bold bg-green-100 text-green-700 rounded px-1">Search Console</span> data is verified. Rankings cannot be guaranteed.
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E9E9EC]">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#0B0B0D] text-white'
                  : 'text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F7F7F9]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── OVERVIEW ────────────────────────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Keywords', value: keywords.length, sub: `${highPriorityKw} high priority`, icon: Tag, color: 'text-[#9C2FF1]' },
              { label: 'Tanglish Keywords', value: tanglishKw, sub: 'Natural language Tamil', icon: Globe, color: 'text-blue-600' },
              { label: 'Content Opportunities', value: opportunities.length, sub: `${pendingOps} pending review`, icon: Lightbulb, color: 'text-orange-500' },
              { label: 'Technical Health', value: `${healthPassed}/${healthTotal}`, sub: 'Checks passed', icon: Activity, color: 'text-green-600' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-[#E9E9EC] bg-white p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#6B6870]">{stat.label}</span>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div className="font-display text-2xl font-extrabold text-[#0B0B0D]">{stat.value}</div>
                  <div className="text-[11px] text-[#9A9BA1] mt-0.5">{stat.sub}</div>
                </div>
              );
            })}
          </div>

          {/* Action alerts */}
          {criticalTasks > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="font-bold text-red-700">{criticalTasks} Critical SEO action{criticalTasks > 1 ? 's' : ''} pending</span>
              </div>
              <div className="space-y-2">
                {weeklyPlan?.tasks.filter(t => t.priority === 'critical' && t.status !== 'done').map(t => (
                  <div key={t.id} className="flex items-start gap-2 text-sm text-red-800">
                    <span className="mt-1 w-2 h-2 rounded-full bg-red-500 shrink-0" />
                    <span>{t.action}</span>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setActiveTab('weekly-plan')} className="mt-3 text-xs font-bold text-red-700 hover:underline">
                View Weekly Plan →
              </button>
            </div>
          )}

          {/* Search intent breakdown */}
          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-6">
            <h3 className="font-display text-lg font-extrabold text-[#0B0B0D] mb-4">Search Intent Distribution</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {(['transactional', 'commercial', 'informational', 'local', 'navigational', 'problem-based'] as const).map(intent => {
                const count = keywords.filter(k => k.intent === intent).length;
                return (
                  <div key={intent} className={`rounded-xl px-3 py-3 text-center ${intentBadge(intent)}`}>
                    <div className="text-xl font-extrabold">{count}</div>
                    <div className="text-[11px] font-semibold capitalize mt-0.5">{intent}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top opportunities */}
          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-extrabold text-[#0B0B0D]">Top Content Opportunities</h3>
              <button type="button" onClick={() => setActiveTab('opportunities')} className="text-xs font-bold text-[#9C2FF1] hover:underline">View all →</button>
            </div>
            <div className="space-y-3">
              {[...opportunities].sort((a, b) => b.totalScore - a.totalScore).slice(0, 4).map(op => (
                <div key={op.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B0B0D] truncate">{op.title}</p>
                    <p className="text-[11px] text-[#9A9BA1]">{op.page} · {sourceTag(op.source)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-sm font-bold text-[#9C2FF1]">{op.totalScore}/10</div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${opportunityStatusColor(op.status)}`}>{op.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap summary */}
          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-6">
            <h3 className="font-display text-lg font-extrabold text-[#0B0B0D] mb-2">SEO Priority Roadmap</h3>
            <p className="text-xs text-[#9A9BA1] mb-4">Based on your implementation plan. Mark tasks complete in Weekly Plan.</p>
            <div className="space-y-2">
              {[
                { priority: '1', label: 'Brand SEO + Technical SEO', desc: 'Google indexing, GSC verification, og:image, correct SITE_URL', done: false },
                { priority: '2', label: 'Mobile App & Software SEO', desc: 'Service sub-pages live, keywords mapped, structured data validated', done: true },
                { priority: '3', label: 'Local SEO', desc: 'Location pages live, Google Business Profile verified', done: false },
                { priority: '4', label: 'Training & Career SEO', desc: 'Academy sub-pages, career support, keyword coverage', done: true },
                { priority: '5', label: 'Search Intelligence Dashboard', desc: 'IntentMesh live, keyword database, monthly optimization', done: true },
              ].map(step => (
                <div key={step.priority} className={`flex items-center gap-3 rounded-xl px-4 py-3 ${step.done ? 'bg-green-50 border border-green-200' : 'bg-[#F7F7F9] border border-[#E9E9EC]'}`}>
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${step.done ? 'bg-green-500 text-white' : 'bg-[#F3E6FC] text-[#9C2FF1]'}`}>{step.done ? '✓' : step.priority}</span>
                  <div>
                    <p className="text-sm font-semibold text-[#0B0B0D]">{step.label}</p>
                    <p className="text-[11px] text-[#6B6870]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── KEYWORDS ────────────────────────────────────────────────────────── */}
      {activeTab === 'keywords' && (
        <div className="space-y-5">
          {/* Filters + Add */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9A9BA1]" />
              <input
                value={kwFilter}
                onChange={e => setKwFilter(e.target.value)}
                placeholder="Search keywords..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E9E9EC] bg-white text-sm focus:outline-none focus:border-[#9C2FF1]"
              />
            </div>
            <select value={kwCatFilter} onChange={e => setKwCatFilter(e.target.value)} className="rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]">
              {kwCategories.map(c => <option key={c} value={c}>{c === 'all' ? 'All categories' : c}</option>)}
            </select>
            <select value={kwIntentFilter} onChange={e => setKwIntentFilter(e.target.value)} className="rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]">
              {kwIntents.map(i => <option key={i} value={i}>{i === 'all' ? 'All intents' : i}</option>)}
            </select>
            <button type="button" onClick={() => setShowAddKw(!showAddKw)} className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] hover:bg-[#352673] text-white px-4 py-2 text-xs font-bold transition-colors">
              <Plus className="w-3.5 h-3.5" />
              <span>Add Keyword</span>
            </button>
          </div>

          {/* Add keyword form */}
          {showAddKw && (
            <form onSubmit={handleAddKeyword} className="rounded-2xl border border-[#9C2FF1]/30 bg-[#F5EEFF] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0D] mb-1">Keyword phrase *</label>
                <input required value={newKw.phrase} onChange={e => setNewKw(p => ({ ...p, phrase: e.target.value }))} placeholder="e.g. app development Tiruppur" className="w-full rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0D] mb-1">Intent</label>
                <select value={newKw.intent} onChange={e => setNewKw(p => ({ ...p, intent: e.target.value }))} className="w-full rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]">
                  {['transactional', 'commercial', 'informational', 'local', 'navigational', 'problem-based'].map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0D] mb-1">Category</label>
                <input value={newKw.category} onChange={e => setNewKw(p => ({ ...p, category: e.target.value }))} placeholder="mobile-app, training, career..." className="w-full rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0D] mb-1">Location</label>
                <input value={newKw.location} onChange={e => setNewKw(p => ({ ...p, location: e.target.value }))} placeholder="Tamil Nadu / Tiruppur / India" className="w-full rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0D] mb-1">Target page</label>
                <input value={newKw.page} onChange={e => setNewKw(p => ({ ...p, page: e.target.value }))} placeholder="/services/mobile-app-development" className="w-full rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0D] mb-1">Language</label>
                <select value={newKw.language} onChange={e => setNewKw(p => ({ ...p, language: e.target.value }))} className="w-full rounded-xl border border-[#E9E9EC] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#9C2FF1]">
                  <option value="en">English</option>
                  <option value="tanglish">Tanglish</option>
                  <option value="ta">Tamil</option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-3 flex gap-3 justify-end">
                <button type="button" onClick={() => setShowAddKw(false)} className="rounded-full border border-[#E9E9EC] bg-white px-5 py-2 text-xs font-semibold">Cancel</button>
                <button type="submit" className="rounded-full bg-[#9C2FF1] hover:bg-[#352673] text-white px-5 py-2 text-xs font-bold transition-colors">Add Keyword</button>
              </div>
            </form>
          )}

          {/* Stats strip */}
          <div className="text-xs text-[#9A9BA1]">
            Showing {filteredKw.length} of {keywords.length} keywords
            {kwFilter && ` matching "${kwFilter}"`}
            {kwCatFilter !== 'all' && ` in category "${kwCatFilter}"`}
          </div>

          {/* Keyword table */}
          <div className="rounded-2xl border border-[#E9E9EC] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#F7F7F9] border-b border-[#E9E9EC]">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6870]">Keyword</th>
                    <th className="text-left px-3 py-3 font-semibold text-[#6B6870]">Intent</th>
                    <th className="text-left px-3 py-3 font-semibold text-[#6B6870]">Category</th>
                    <th className="text-left px-3 py-3 font-semibold text-[#6B6870]">Location</th>
                    <th className="text-left px-3 py-3 font-semibold text-[#6B6870]">Target Page</th>
                    <th className="text-center px-3 py-3 font-semibold text-[#6B6870]">Priority</th>
                    <th className="text-left px-3 py-3 font-semibold text-[#6B6870]">Source</th>
                    <th className="px-3 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E9EC]">
                  {filteredKw.map(kw => (
                    <tr key={kw.id} className="hover:bg-[#F7F7F9] transition-colors">
                      <td className="px-4 py-3 font-medium text-[#0B0B0D] max-w-[220px]">
                        <div className="truncate">{kw.phrase}</div>
                        {kw.language === 'tanglish' && <span className="text-[10px] text-orange-600 font-semibold">Tanglish</span>}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2 py-0.5 font-semibold capitalize ${intentBadge(kw.intent)}`}>{kw.intent}</span>
                      </td>
                      <td className="px-3 py-3 text-[#6B6870]">{kw.category}</td>
                      <td className="px-3 py-3 text-[#6B6870]">{kw.location}</td>
                      <td className="px-3 py-3 text-[#9C2FF1] font-mono truncate max-w-[180px]">{kw.page}</td>
                      <td className="px-3 py-3 text-center">
                        <span className={`inline-block w-2 h-2 rounded-full ${priorityDot(kw.priority)}`} title={kw.priority} />
                      </td>
                      <td className="px-3 py-3">{sourceTag(kw.source)}</td>
                      <td className="px-3 py-3">
                        <button type="button" onClick={() => handleDeleteKeyword(kw.id)} className="text-[#9A9BA1] hover:text-red-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredKw.length === 0 && (
              <div className="py-12 text-center text-sm text-[#9A9BA1]">No keywords match your filters.</div>
            )}
          </div>
        </div>
      )}

      {/* ── OPPORTUNITIES ───────────────────────────────────────────────────── */}
      {activeTab === 'opportunities' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'pending', 'approved', 'in-progress', 'published', 'rejected'] as const).map(s => (
                <button key={s} type="button" onClick={() => setOpFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${opFilter === s ? 'bg-[#0B0B0D] text-white' : 'bg-white border border-[#E9E9EC] text-[#6B6870] hover:text-[#0B0B0D]'}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)} {s !== 'all' ? `(${opportunities.filter(o => o.status === s).length})` : `(${opportunities.length})`}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E9E9EC] bg-yellow-50 px-4 py-2.5 text-xs text-yellow-800">
            <strong>Human approval required:</strong> Content marked <span className="font-bold bg-purple-100 text-purple-700 rounded px-1">AI suggestion</span> must be reviewed and approved before creating any article or page. Set status to <strong>approved</strong> when you decide to proceed.
          </div>

          <div className="space-y-4">
            {filteredOps.sort((a, b) => b.totalScore - a.totalScore).map(op => (
              <div key={op.id} className="rounded-2xl border border-[#E9E9EC] bg-white p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${opportunityStatusColor(op.status)}`}>{op.status}</span>
                      {sourceTag(op.source)}
                    </div>
                    <h4 className="font-display text-base font-bold text-[#0B0B0D]">{op.title}</h4>
                    <p className="text-xs text-[#9C2FF1] font-mono mt-1">{op.page}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-center">
                      <div className="text-2xl font-extrabold text-[#9C2FF1]">{op.totalScore}</div>
                      <div className="text-[10px] text-[#9A9BA1]">/ 10 score</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Search Relevance', value: op.searchRelevance },
                    { label: 'Business Relevance', value: op.businessRelevance },
                    { label: 'Conversion Potential', value: op.conversionPotential },
                    { label: 'Content Uniqueness', value: op.contentUniqueness },
                  ].map(m => (
                    <div key={m.label} className="rounded-xl bg-[#F7F7F9] p-3 text-center">
                      <div className="text-lg font-extrabold text-[#0B0B0D]">{m.value}<span className="text-xs text-[#9A9BA1]">/10</span></div>
                      <div className="text-[11px] text-[#6B6870] mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full border border-[#E9E9EC] px-2 py-1 text-[#6B6870]">Demand: <strong>{op.demandEvidence}</strong></span>
                  <span className="rounded-full border border-[#E9E9EC] px-2 py-1 text-[#6B6870]">Competition: <strong>{op.competition}</strong></span>
                  <span className="rounded-full border border-[#E9E9EC] px-2 py-1 text-[#6B6870]">Coverage: <strong>{op.existingCoverage}</strong></span>
                </div>

                {op.status === 'pending' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleOpStatus(op.id, 'approved')} className="rounded-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 text-xs font-bold transition-colors">Approve for creation</button>
                    <button type="button" onClick={() => handleOpStatus(op.id, 'rejected')} className="rounded-full border border-[#E9E9EC] bg-white hover:bg-red-50 hover:text-red-700 px-4 py-1.5 text-xs font-semibold transition-colors">Reject</button>
                  </div>
                )}
                {op.status === 'approved' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleOpStatus(op.id, 'in-progress')} className="rounded-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-1.5 text-xs font-bold transition-colors">Mark in progress</button>
                    <button type="button" onClick={() => handleOpStatus(op.id, 'published')} className="rounded-full bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 text-xs font-bold transition-colors">Mark published</button>
                  </div>
                )}
                {op.status === 'in-progress' && (
                  <button type="button" onClick={() => handleOpStatus(op.id, 'published')} className="mt-4 rounded-full bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 text-xs font-bold transition-colors">Mark published</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TECHNICAL SEO ────────────────────────────────────────────────────── */}
      {activeTab === 'technical' && health && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#0B0B0D]">Technical SEO Health</h3>
              <p className="text-xs text-[#9A9BA1] mt-0.5">Last checked: {new Date(health.lastChecked).toLocaleString('en-IN')}</p>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-extrabold text-[#9C2FF1]">{healthPassed}/{healthTotal}</div>
              <div className="text-xs text-[#9A9BA1]">checks passed</div>
            </div>
          </div>

          {/* Summary pills */}
          <div className="flex flex-wrap gap-2">
            {(['pass', 'warning', 'fail', 'action-required'] as const).map(s => {
              const count = health.items.filter(i => i.status === s).length;
              if (!count) return null;
              return (
                <div key={s} className={`rounded-full px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 ${
                  s === 'pass' ? 'bg-green-100 text-green-800' :
                  s === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                  s === 'fail' ? 'bg-red-100 text-red-800' :
                  'bg-orange-100 text-orange-800'
                }`}>
                  {count} {s}
                </div>
              );
            })}
          </div>

          <div className="space-y-3">
            {health.items.map(item => (
              <div key={item.id} className={`rounded-2xl border p-4 flex items-start gap-3 ${
                item.status === 'pass' ? 'border-green-200 bg-green-50' :
                item.status === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                item.status === 'fail' ? 'border-red-200 bg-red-50' :
                'border-orange-200 bg-orange-50'
              }`}>
                {healthIcon(item.status)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#0B0B0D]">{item.check}</p>
                  <p className="text-xs text-[#6B6870] mt-0.5">{item.detail}</p>
                  {!item.verified && item.status !== 'pass' && (
                    <button type="button" onClick={() => handleHealthVerify(item.id)} className="mt-2 rounded-full border border-[#E9E9EC] bg-white px-3 py-1 text-[11px] font-semibold hover:border-green-500 hover:text-green-700 transition-colors">
                      Mark as verified / resolved
                    </button>
                  )}
                </div>
                {item.verified && <span className="text-[10px] font-bold text-green-700 bg-green-100 rounded px-2 py-0.5 shrink-0">Verified</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── WEEKLY PLAN ──────────────────────────────────────────────────────── */}
      {activeTab === 'weekly-plan' && weeklyPlan && (
        <div className="space-y-5">
          <div>
            <h3 className="font-display text-xl font-extrabold text-[#0B0B0D]">Weekly SEO Action Plan</h3>
            <p className="text-xs text-[#9A9BA1] mt-0.5">Week of {weeklyPlan.weekOf} · {pendingTasks} tasks pending</p>
          </div>

          <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-2.5 text-xs text-yellow-800">
            {weeklyPlan.note}
          </div>

          <div className="space-y-3">
            {(['critical', 'high', 'medium', 'low'] as const).map(priority => {
              const tasks = weeklyPlan.tasks.filter(t => t.priority === priority);
              if (!tasks.length) return null;
              return (
                <div key={priority}>
                  <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold mb-3 ${
                    priority === 'critical' ? 'bg-red-100 text-red-800' :
                    priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {priority.toUpperCase()} PRIORITY
                  </div>
                  <div className="space-y-2">
                    {tasks.map(task => (
                      <div key={task.id} className="rounded-2xl border border-[#E9E9EC] bg-white p-4 flex items-start gap-4">
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          priority === 'critical' ? 'bg-red-500' :
                          priority === 'high' ? 'bg-orange-500' :
                          priority === 'medium' ? 'bg-yellow-400' : 'bg-gray-300'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-[10px] font-bold text-[#9C2FF1] bg-[#F3E6FC] rounded px-2 py-0.5">{task.module}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${taskStatusColor(task.status)}`}>{task.status}</span>
                          </div>
                          <p className="text-sm text-[#0B0B0D] font-medium">{task.action}</p>
                        </div>
                        <div className="flex flex-col gap-1.5 shrink-0">
                          {task.status !== 'done' && (
                            <button type="button" onClick={() => handleTaskStatus(task.id, 'done')} className="rounded-lg bg-green-500 hover:bg-green-600 text-white px-3 py-1 text-[11px] font-bold transition-colors">Done</button>
                          )}
                          {task.status === 'pending' && (
                            <button type="button" onClick={() => handleTaskStatus(task.id, 'in-progress')} className="rounded-lg bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 text-[11px] font-bold transition-colors">Start</button>
                          )}
                          {task.status !== 'skipped' && task.status !== 'done' && (
                            <button type="button" onClick={() => handleTaskStatus(task.id, 'skipped')} className="rounded-lg border border-[#E9E9EC] text-[#9A9BA1] px-3 py-1 text-[11px] font-semibold hover:text-[#0B0B0D] transition-colors">Skip</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── GEO INTELLIGENCE ─────────────────────────────────────────────────── */}
      {activeTab === 'geo' && (
        <div className="space-y-5">
          <div>
            <h3 className="font-display text-xl font-extrabold text-[#0B0B0D]">Geo-Intent Intelligence</h3>
            <p className="text-xs text-[#9A9BA1] mt-0.5">Location pages and local search coverage for INMY's service areas.</p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-800">
            <strong>Transparency:</strong> Location pages exist only for cities where INMY genuinely provides services. No fake offices, fake addresses, or fabricated local customers. All pages are live at their URLs.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {GEO_LOCATIONS.map(loc => (
              <div key={loc.city} className="rounded-2xl border border-[#E9E9EC] bg-white p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#9C2FF1]" />
                    <h4 className="font-display text-lg font-bold text-[#0B0B0D]">{loc.city}</h4>
                  </div>
                  <span className="rounded-full bg-green-100 text-green-800 px-2.5 py-0.5 text-[10px] font-bold">{loc.status}</span>
                </div>
                <p className="text-xs text-[#6B6870] mb-3 leading-relaxed">{loc.note}</p>
                <div className="text-xs font-semibold text-[#0B0B0D] mb-1">Services targeted:</div>
                <div className="text-xs text-[#6B6870] mb-3">{loc.services}</div>
                <a href={`https://inmy-frontend-wcbw.vercel.app${loc.page}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9C2FF1] hover:underline">
                  <Link2 className="w-3 h-3" />
                  <span>{loc.page}</span>
                </a>
                <div className="mt-3 pt-3 border-t border-[#E9E9EC]">
                  <div className="text-[11px] text-[#9A9BA1] font-semibold mb-1.5">Top keywords for this location:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {keywords
                      .filter(k => k.location.toLowerCase().includes(loc.city.toLowerCase()) && k.priority === 'high')
                      .slice(0, 4)
                      .map(k => (
                        <span key={k.id} className="rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-2 py-0.5 text-[11px] text-[#0B0B0D]">{k.phrase}</span>
                      ))}
                    {keywords.filter(k => k.location.toLowerCase().includes(loc.city.toLowerCase())).length === 0 && (
                      <span className="text-[11px] text-[#9A9BA1]">No location-specific keywords yet</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tanglish keywords section */}
          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-6">
            <h4 className="font-display text-lg font-bold text-[#0B0B0D] mb-2">Tanglish & Natural Language Keywords</h4>
            <p className="text-xs text-[#6B6870] mb-4">These are how Tamil Nadu users actually search — in Tanglish. All are mapped to the most relevant pages.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {keywords.filter(k => k.language === 'tanglish').map(k => (
                <div key={k.id} className="flex items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2">
                  <span className="text-sm font-medium text-[#0B0B0D]">{k.phrase}</span>
                  <span className="text-[11px] font-mono text-orange-700 shrink-0">{k.page}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
