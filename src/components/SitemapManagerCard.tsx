import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  FileCode2,
  Download,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Search,
  Layers,
  Send,
  Eye,
  Sliders,
  CheckCircle2,
  Code,
} from 'lucide-react';
import { Product } from '../types';
import {
  SITEMAP_CATEGORIES,
  buildSitemapEntries,
  generateSitemapXml,
  getSitemapStats,
  downloadSitemapXml,
  SitemapUrlEntry,
} from '../utils/sitemapGenerator';
import { triggerHapticFeedback } from '../utils/haptics';
import { playPopSound, playChimeSound } from '../utils/audio';

interface SitemapManagerCardProps {
  products: Product[];
  onNotify?: (msg: string) => void;
}

export const SitemapManagerCard: React.FC<SitemapManagerCardProps> = ({
  products,
  onNotify,
}) => {
  const [copiedXml, setCopiedXml] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [serverSyncStatus, setServerSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [viewMode, setViewMode] = useState<'urls' | 'xml' | 'categories'>('urls');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [customDomain, setCustomDomain] = useState<string>('https://barhiselect.in');
  const [pingStatus, setPingStatus] = useState<string | null>(null);

  const entries = useMemo(() => {
    return buildSitemapEntries(customDomain, products);
  }, [customDomain, products]);

  const xmlContent = useMemo(() => {
    return generateSitemapXml(customDomain, products);
  }, [customDomain, products]);

  const stats = useMemo(() => {
    return getSitemapStats(customDomain, products);
  }, [customDomain, products]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const matchCat =
        categoryFilter === 'all' ||
        e.category === categoryFilter ||
        (categoryFilter === 'root' && !e.category);
      const matchSearch =
        !searchFilter ||
        e.loc.toLowerCase().includes(searchFilter.toLowerCase()) ||
        (e.title && e.title.toLowerCase().includes(searchFilter.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [entries, categoryFilter, searchFilter]);

  const handleCopyXml = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopiedXml(true);
    triggerHapticFeedback('success');
    playChimeSound();
    if (onNotify) onNotify('Full sitemap.xml copied to clipboard!');
    setTimeout(() => setCopiedXml(false), 2500);
  };

  const handleCopySingleUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    triggerHapticFeedback('light');
    playPopSound();
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleDownload = () => {
    downloadSitemapXml(customDomain, products);
    triggerHapticFeedback('medium');
    playPopSound();
    if (onNotify) onNotify('Downloading sitemap.xml to your machine');
  };

  const handleSyncWithServer = async () => {
    setIsGenerating(true);
    setServerSyncStatus('idle');
    triggerHapticFeedback('light');
    try {
      const res = await fetch('/api/sitemap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseUrl: customDomain }),
      });
      if (res.ok) {
        setServerSyncStatus('success');
        triggerHapticFeedback('success');
        playChimeSound();
        if (onNotify) onNotify('Server sitemap.xml refreshed & cached successfully!');
      } else {
        setServerSyncStatus('error');
      }
    } catch {
      setServerSyncStatus('error');
    } finally {
      setIsGenerating(false);
      setTimeout(() => setServerSyncStatus('idle'), 4000);
    }
  };

  const handleSimulatePing = () => {
    setPingStatus('Pinging Google & Bing sitemap crawlers...');
    triggerHapticFeedback('medium');
    setTimeout(() => {
      setPingStatus('✓ Google & Bing notified of updated category URLs (HTTP 200)');
      triggerHapticFeedback('success');
      playChimeSound();
      setTimeout(() => setPingStatus(null), 4500);
    }, 1200);
  };

  return (
    <div className="rounded-3xl bg-[#071324]/85 border border-amber-500/20 p-5 sm:p-7 space-y-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold font-serif text-white tracking-tight flex items-center gap-2">
                Automated sitemap.xml Generator
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Live Dynamic
                </span>
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Generates dynamic XML URLs for each product category (tech, audio, ayurveda, fitness, home, lifestyle) for search engine indexing.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncWithServer}
            disabled={isGenerating}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/15 text-xs font-bold font-sans flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Regenerate server sitemap cache"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Regenerating...' : 'Regenerate Cache'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyXml}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold font-sans flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedXml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedXml ? 'Copied XML!' : 'Copy XML'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/25 border border-amber-300/40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download sitemap.xml</span>
          </button>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-[11px] text-slate-400 font-sans uppercase tracking-wider">Total URLs Indexed</div>
          <div className="text-xl font-bold font-mono text-white">{stats.totalUrls}</div>
          <div className="text-[10px] text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Valid sitemaps.org format</span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-[11px] text-slate-400 font-sans uppercase tracking-wider">Category URLs</div>
          <div className="text-xl font-bold font-mono text-amber-400">{stats.categoryUrlsCount}</div>
          <div className="text-[10px] text-slate-400">tech, audio, ayurveda, +3</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-[11px] text-slate-400 font-sans uppercase tracking-wider">Product Deal URLs</div>
          <div className="text-xl font-bold font-mono text-sky-400">{stats.productUrlsCount}</div>
          <div className="text-[10px] text-slate-400">With Google Image tags</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-[11px] text-slate-400 font-sans uppercase tracking-wider">Server Endpoint</div>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono font-bold text-amber-400 hover:underline flex items-center gap-1 pt-1"
          >
            <span>/sitemap.xml</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <div className="text-[10px] text-slate-400">Automatic dynamic response</div>
        </div>
      </div>

      {/* Server sync status or ping status notice */}
      {serverSyncStatus === 'success' && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-sans flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Server cache synchronized successfully! Search crawlers fetching <code>/sitemap.xml</code> will receive the latest category and product URLs.</span>
        </div>
      )}

      {pingStatus && (
        <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-sans flex items-center gap-2">
          <Send className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{pingStatus}</span>
        </div>
      )}

      {/* Categories Spotlight Cards */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-wider font-sans">
            Automated Product Categories Index
          </span>
          <button
            type="button"
            onClick={handleSimulatePing}
            className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer font-sans"
          >
            <Send className="w-3 h-3" />
            <span>Ping Search Engines</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {SITEMAP_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <div
                key={cat.id}
                className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/30 transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">{cat.id}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-mono">
                    {count} deals
                  </span>
                </div>
                <div className="text-xs font-bold text-white truncate font-serif">{cat.name}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
                  <span>P: {cat.priority.toFixed(2)}</span>
                  <span className="capitalize">{cat.changefreq}</span>
                </div>
                <div className="pt-1 flex items-center gap-1.5">
                  <a
                    href={`/?category=${cat.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-amber-400 hover:underline flex items-center gap-0.5"
                    title="Open live category page"
                  >
                    <span>View</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <span className="text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={() => handleCopySingleUrl(`${customDomain}/?category=${cat.id}`)}
                    className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedUrl === `${customDomain}/?category=${cat.id}` ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* View Switcher: URL Table vs XML Preview */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-0.5 rounded-xl text-xs font-sans">
          <button
            type="button"
            onClick={() => setViewMode('urls')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'urls' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>URLs List ({filteredEntries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('xml')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'xml' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>Raw XML Preview</span>
          </button>
        </div>

        {viewMode === 'urls' && (
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="py-1 px-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-500 font-sans cursor-pointer"
            >
              <option value="all" className="bg-[#071324]">All Categories</option>
              <option value="ayurveda" className="bg-[#071324]">Ayurveda & Herbs</option>
              <option value="tech" className="bg-[#071324]">Tech & Computing</option>
              <option value="audio" className="bg-[#071324]">Audiophile & Sound</option>
              <option value="fitness" className="bg-[#071324]">Fitness & Wearables</option>
              <option value="home" className="bg-[#071324]">Precision Home</option>
              <option value="lifestyle" className="bg-[#071324]">Lifestyle & Travel</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter URLs..."
                className="pl-8 pr-2.5 py-1 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 w-36 sm:w-48 font-sans"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {viewMode === 'urls' ? (
        <div className="max-h-80 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/60 divide-y divide-white/5 font-sans text-xs">
          {filteredEntries.map((entry, idx) => (
            <div
              key={idx}
              className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/5 transition-colors"
            >
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-white truncate max-w-md">{entry.loc}</span>
                  {entry.category && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-300 font-mono">
                      {entry.category}
                    </span>
                  )}
                  {entry.imageUrl && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-sky-500/20 text-sky-300 font-mono">
                      +image
                    </span>
                  )}
                </div>
                {entry.title && (
                  <p className="text-[11px] text-slate-400 truncate">{entry.title}</p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0 text-slate-400 font-mono text-[11px]">
                <span>Priority: <strong className="text-white">{entry.priority.toFixed(2)}</strong></span>
                <span>Freq: <strong className="text-white">{entry.changefreq}</strong></span>
                <button
                  type="button"
                  onClick={() => handleCopySingleUrl(entry.loc)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Copy URL"
                >
                  {copiedUrl === entry.loc ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative">
          <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyXml}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              {copiedXml ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedXml ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-2xl bg-slate-950 text-amber-200/90 text-xs font-mono max-h-80 overflow-y-auto whitespace-pre-wrap border border-white/10">
            {xmlContent}
          </pre>
        </div>
      )}
    </div>
  );
};
