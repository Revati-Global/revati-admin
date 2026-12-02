import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  FolderTree,
  Package,
  FileText,
  Wrench,
  Factory,
  Mail,
  Send,
  HelpCircle,
  Layers,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  TrendingUp,
  Globe,
  Sparkles,
  Briefcase,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
  Settings,
  AlertTriangle
} from 'lucide-react';

export function DashboardPage() {
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase();
  const canViewStorage = ['super admin', 'admin'].includes(role);
  const canEditContent = ['super admin', 'admin', 'editor'].includes(role);

  const [stats, setStats] = useState({
    categories: 0,
    products: 0,
    blogs: 0,
    services: 0,
    industries: 0,
    projects: 0,
    downloads: 0,
    faqs: 0,
    inquiries: 0,
    subscribers: 0,
  });
  const [storageUsage, setStorageUsage] = useState(null);
  const [loadingStorage, setLoadingStorage] = useState(canViewStorage);
  const [loading, setLoading] = useState(true);

  const loadStorage = useCallback(async () => {
    if (!canViewStorage) return;
    try {
      setLoadingStorage(true);
      const res = await api.get('/admin/storage/usage');
      if (res.data?.result === 'success') {
        setStorageUsage(res.data);
      }
    } catch {
      setStorageUsage(null);
    } finally {
      setLoadingStorage(false);
    }
  }, [canViewStorage]);

  const loadMetrics = useCallback(async () => {
    try {
      setLoading(true);
      const [
        cats,
        prods,
        blogs,
        solutions,
        applications,
        projects,
        downloads,
        faqs,
        enquiries,
        subs
      ] = await Promise.allSettled([
        api.get('/admin/categories'),
        api.get('/admin/products'),
        api.get('/admin/blogs'),
        api.get('/admin/solutions'),
        api.get('/admin/applications'),
        api.get('/admin/projects'),
        api.get('/admin/downloads'),
        api.get('/admin/faqs'),
        api.get('/admin/enquiries'),
        api.get('/admin/subscribers')
      ]);

      setStats({
        categories: cats.status === 'fulfilled' ? (cats.value.data.categories?.length || 0) : 0,
        products: prods.status === 'fulfilled' ? (prods.value.data.products?.length || prods.value.data.data?.length || 0) : 0,
        blogs: blogs.status === 'fulfilled' ? (blogs.value.data.blogs?.length || 0) : 0,
        services: solutions.status === 'fulfilled' ? (solutions.value.data.solutions?.length || 0) : 0,
        industries: applications.status === 'fulfilled' ? (applications.value.data.applications?.length || 0) : 0,
        projects: projects.status === 'fulfilled' ? (projects.value.data.projects?.length || 0) : 0,
        downloads: downloads.status === 'fulfilled' ? (downloads.value.data.downloads?.length || 0) : 0,
        faqs: faqs.status === 'fulfilled' ? (faqs.value.data.types?.reduce((acc, t) => acc + (t.faqs?.length || 0), 0) || faqs.value.data.faqs?.length || 0) : 0,
        inquiries: enquiries.status === 'fulfilled' ? (enquiries.value.data.enquiries?.length || enquiries.value.data.data?.length || 0) : 0,
        subscribers: subs.status === 'fulfilled' ? (subs.value.data.subscribers?.length || 0) : 0,
      });
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMetrics();
    loadStorage();
  }, [loadMetrics, loadStorage]);

  const primaryCards = [
    {
      title: 'Products & Systems',
      count: stats.products,
      path: '/products',
      icon: Package,
      note: 'Heat pumps, boilers & HVAC machinery',
      iconBg: 'bg-[#645394]/10 text-[#645394] border border-[#645394]/20'
    },
    {
      title: 'Product Categories',
      count: stats.categories,
      path: '/categories',
      icon: FolderTree,
      note: 'Multi-level equipment hierarchy',
      iconBg: 'bg-[#524378]/10 text-[#524378] border border-[#524378]/20'
    },
    {
      title: 'Articles & Blogs',
      count: stats.blogs,
      path: '/blogs',
      icon: FileText,
      note: 'Technical publications & news',
      iconBg: 'bg-[#645394]/10 text-[#645394] border border-[#645394]/20'
    },
    {
      title: 'Engineering Solutions',
      count: stats.services,
      path: '/solutions',
      icon: Wrench,
      note: 'Turnkey services & maintenance',
      iconBg: 'bg-[#524378]/10 text-[#524378] border border-[#524378]/20'
    },
  ];

  const secondaryCards = [
    { title: 'Customer Enquiries', count: stats.inquiries, path: '/enquiries', icon: Mail, subtitle: 'Direct RFQs & leads' },
    { title: 'Projects & References', count: stats.projects, path: '/projects', icon: Briefcase, subtitle: 'Commissioned case studies' },
    { title: 'Applications & Sectors', count: stats.industries, path: '/applications', icon: Factory, subtitle: 'Industrial use cases' },
    { title: 'Brochures & Downloads', count: stats.downloads, path: '/downloads', icon: Download, subtitle: 'Technical datasheets & PDFs' },
    { title: 'Subscribers', count: stats.subscribers, path: '/subscribers', icon: Send, subtitle: 'Newsletter audience' },
    { title: 'Active FAQs', count: stats.faqs, path: '/faqs', icon: HelpCircle, subtitle: 'Knowledge base Q&A' },
  ];

  const totalUsedMB = Number(storageUsage?.totalMegabytes ?? storageUsage?.totalUsedMB ?? 0);
  const limitMB = Number(storageUsage?.limitMegabytes ?? 1024);
  const usedPercent = Math.min(100, Number(storageUsage?.usedPercent ?? 0));
  const isHighStorage = usedPercent >= 70;
  const totalFiles = storageUsage?.totalFiles ?? 0;

  const topFolders = Object.entries(storageUsage?.breakdown || {})
    .filter(([, info]) => (info?.files || 0) > 0)
    .sort((a, b) => (b[1]?.bytes || 0) - (a[1]?.bytes || 0))
    .slice(0, 3);

  const formatFolderSize = (bytes = 0) => {
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) return `${mb.toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  return (
    <div className="space-y-8">
      {/* Executive Welcome Header */}
      <div className="rounded-2xl bg-white border border-[#D9DDE3] p-6 md:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#645394]/10 border border-[#645394]/20 text-[#645394] text-[11px] font-bold tracking-wider uppercase font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                Revati Global Pvt. Ltd.
              </span>
              {user?.role && (
                <span className="px-2.5 py-1 rounded-full bg-[#F2F1F5] border border-[#D9DDE3] text-[#35313B] text-[11px] font-bold uppercase font-mono tracking-wider">
                  {user.role}
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-[#35313B] tracking-tight font-heading">
              Welcome back, {user?.name || 'Administrator'}
            </h1>
            <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
              Manage industrial thermal machinery, engineering solutions, technical resources, and live customer enquiries from one place.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {canEditContent && (
              <>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#645394] hover:bg-[#524378] text-white font-bold text-xs shadow-sm transition active:scale-95 font-heading"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </Link>
                <Link
                  to="/blogs"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F2F1F5] text-[#35313B] border border-[#D9DDE3] hover:border-[#645394] font-bold text-xs transition font-heading"
                >
                  <FileText className="w-4 h-4 text-[#645394]" />
                  <span>Publish Article</span>
                </Link>
              </>
            )}
            <a
              href={import.meta.env.VITE_SITE_URL || 'https://revatiglobal.com'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2F1F5] hover:bg-[#645394]/10 text-[#645394] border border-[#D9DDE3] font-bold text-xs transition font-heading"
            >
              <Globe className="w-4 h-4" />
              <span>Live Website</span>
            </a>
          </div>
        </div>
      </div>

      {/* Core Engineering Collections */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#645394] flex items-center gap-2 font-mono">
            <TrendingUp className="w-4 h-4" />
            <span>Core Catalog & Engineering</span>
          </h2>
          <span className="text-xs text-slate-400 font-medium">Synced with live website</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {primaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.path}
                to={card.path}
                className="group rounded-2xl bg-white hover:bg-[#F2F1F5]/70 border border-[#D9DDE3] hover:border-[#645394] p-6 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between"
              >
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 transition-transform group-hover:scale-110" />
                  </div>
                  <span className="p-2 rounded-lg text-slate-400 group-hover:text-[#645394] transition">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <div className="mt-6">
                  <div className="text-3xl font-extrabold text-[#35313B] tracking-tight font-mono">
                    {loading ? '—' : card.count}
                  </div>
                  <div className="text-sm font-bold text-[#35313B] group-hover:text-[#645394] mt-1 font-heading transition">
                    {card.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{card.note}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Business Leads & Content Modules */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#645394] flex items-center gap-2 font-mono">
          <Layers className="w-4 h-4" />
          <span>Leads, Case Studies & Resources</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {secondaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.path}
                to={card.path}
                className="flex items-center justify-between p-5 rounded-2xl bg-white hover:bg-[#F2F1F5]/70 border border-[#D9DDE3] hover:border-[#645394] transition group shadow-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="p-3 rounded-xl bg-[#F2F1F5] border border-[#D9DDE3] text-[#645394] group-hover:text-white group-hover:bg-[#645394] group-hover:border-[#645394] transition shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#35313B] truncate font-heading">{card.title}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{card.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 pl-3">
                  <span className="text-lg font-extrabold text-[#645394] font-mono">
                    {loading ? '—' : card.count}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#645394] transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* System Connectivity & Supabase Storage Quota */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Connectivity Status */}
        <div
          className={`${
            canViewStorage ? 'lg:col-span-5' : 'lg:col-span-12'
          } p-6 rounded-2xl bg-white border border-[#D9DDE3] shadow-sm flex flex-col justify-between gap-5`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#35313B] font-heading">System Operational</h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold font-mono uppercase">
                    Connected
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  API gateway, PostgreSQL database, and media CDN are connected and synced with revatiglobal.com.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#D9DDE3]/70">
            {canViewStorage && (
              <Link
                to="/settings"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F2F1F5] hover:bg-[#645394]/10 text-[#35313B] hover:text-[#645394] border border-[#D9DDE3] text-xs font-semibold transition"
              >
                <Settings className="w-3.5 h-3.5 text-[#645394]" />
                <span>Company Settings</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                loadMetrics();
                loadStorage();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F2F1F5] text-slate-600 hover:text-[#645394] border border-[#D9DDE3] text-xs font-semibold transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading || loadingStorage ? 'animate-spin' : ''}`} />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>

        {/* Supabase Storage Quota Widget (Super Admin / Admin) */}
        {canViewStorage && (
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#D9DDE3] shadow-sm flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    isHighStorage
                      ? 'bg-amber-50 border-amber-200 text-amber-600'
                      : 'bg-[#645394]/10 border-[#645394]/20 text-[#645394]'
                  }`}
                >
                  {isHighStorage ? <AlertTriangle className="w-5 h-5" /> : <HardDrive className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#35313B] font-heading">Media Storage Quota</h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#F2F1F5] border border-[#D9DDE3] text-slate-600 text-[10px] font-bold font-mono uppercase">
                      1 GB Free Tier
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {loadingStorage
                      ? 'Calculating bucket usage...'
                      : storageUsage
                      ? `${totalFiles} media files active across Supabase storage`
                      : 'Storage usage telemetry currently unavailable'}
                  </p>
                </div>
              </div>

              {!loadingStorage && storageUsage && (
                <div className="text-right">
                  <div className="text-xl font-extrabold text-[#35313B] font-mono">
                    {totalUsedMB.toFixed(1)}{' '}
                    <span className="text-xs font-semibold text-slate-400">/ {limitMB} MB</span>
                  </div>
                  <span
                    className={`text-xs font-bold font-mono ${
                      isHighStorage ? 'text-amber-600' : 'text-[#645394]'
                    }`}
                  >
                    {usedPercent}% used
                  </span>
                </div>
              )}
            </div>

            {/* Clean Progress Bar */}
            <div className="space-y-3">
              <div className="w-full h-2.5 bg-[#F2F1F5] border border-[#D9DDE3]/70 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isHighStorage ? 'bg-amber-500' : 'bg-[#645394]'
                  }`}
                  style={{ width: `${loadingStorage ? 0 : Math.max(storageUsage && totalUsedMB > 0 ? 2 : 0, usedPercent)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {topFolders.map(([folder, info]) => (
                    <span
                      key={folder}
                      className="px-2.5 py-1 rounded-lg bg-[#F2F1F5] border border-[#D9DDE3] text-[11px] font-mono text-slate-600"
                    >
                      <span className="font-bold text-[#35313B] capitalize">{folder}</span>: {formatFolderSize(info.bytes)}
                    </span>
                  ))}
                </div>

                {role === 'super admin' && (
                  <Link
                    to="/cleanup"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#645394] hover:text-[#524378] transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Storage & Cleanup</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
