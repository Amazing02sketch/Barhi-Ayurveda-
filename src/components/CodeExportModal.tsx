import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Download,
  FileCode,
  Copy,
  Check,
  FolderArchive,
  Terminal,
  FileJson,
  Layers,
  Sparkles,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import JSZip from 'jszip';
import { playPopSound } from '../utils/audio';

interface CodeExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodeExportModal: React.FC<CodeExportModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'zip' | 'json' | 'browse' | 'prompt'>('zip');
  const [loading, setLoading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<string>('');
  const [filesMap, setFilesMap] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<string>('package.json');
  const [searchFilter, setSearchFilter] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zipSuccess, setZipSuccess] = useState(false);
  const [jsonSuccess, setJsonSuccess] = useState(false);

  // Fetch project bundle on open
  useEffect(() => {
    if (isOpen && Object.keys(filesMap).length === 0) {
      setLoading(true);
      fetch('/api/export/project-bundle')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.files) {
            setFilesMap(data.files);
            if (data.files['src/App.tsx']) {
              setSelectedFile('src/App.tsx');
            }
          }
        })
        .catch((err) => {
          console.error('Failed to load project bundle:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, filesMap]);

  const fileList = useMemo(() => {
    return Object.keys(filesMap).sort();
  }, [filesMap]);

  const filteredFileList = useMemo(() => {
    if (!searchFilter.trim()) return fileList;
    const q = searchFilter.toLowerCase();
    return fileList.filter((f) => f.toLowerCase().includes(q));
  }, [fileList, searchFilter]);

  // Client-side ZIP Generation using in-memory JSZip (bypasses iframe sandbox download blocks)
  const handleClientSideZipDownload = async () => {
    playPopSound();
    setLoading(true);
    setDownloadProgress('Packaging files into ZIP...');

    try {
      // 1. Ensure filesMap is populated
      let currentFiles = filesMap;
      if (Object.keys(currentFiles).length === 0) {
        setDownloadProgress('Fetching project files from server...');
        const res = await fetch('/api/export/project-bundle');
        const data = await res.json();
        currentFiles = data.files;
        setFilesMap(data.files);
      }

      setDownloadProgress(`Compressing ${Object.keys(currentFiles).length} files into client-side ZIP...`);
      const zip = new JSZip();

      // Add each file into the zip
      for (const [filePath, content] of Object.entries(currentFiles)) {
        zip.file(filePath, content);
      }

      setDownloadProgress('Finalizing compression...');
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      // Trigger instant browser download via Blob URL
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `barhiselect-authentic-ayurveda-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setZipSuccess(true);
      setDownloadProgress('');
      setTimeout(() => setZipSuccess(false), 4000);
    } catch (err: any) {
      console.error('Zip generation error:', err);
      // Fallback: direct download link
      window.location.href = '/barhiselect-source-code.zip';
    } finally {
      setLoading(false);
    }
  };

  // Client-side JSON Project Bundle Download
  const handleDownloadJsonBundle = () => {
    playPopSound();
    try {
      const dataStr = JSON.stringify(
        {
          projectName: 'BarhiSelect Authentic Ayurveda',
          version: '1.0.0',
          exportedAt: new Date().toISOString(),
          fileCount: Object.keys(filesMap).length,
          files: filesMap,
        },
        null,
        2
      );

      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `barhiselect-codebase-bundle-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setJsonSuccess(true);
      setTimeout(() => setJsonSuccess(false), 4000);
    } catch (err) {
      console.error('JSON export error:', err);
    }
  };

  const handleCopyFileContent = (content: string, key: string) => {
    playPopSound();
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const newAiStudioRebuildPrompt = `I am building the BarhiSelect website (Authentic Ayurvedic Products for Global Customers in USA, India, UAE, UK, Canada & Australia).
It is a 100% strict Ayurvedic niche platform with:
1. Allowed categories ONLY: Shilajit Resin, Ashwagandha, Triphala, Brahmi, Neem, Turmeric / Curcumin, Chyawanprash, Shatavari, Moringa, Tulsi, Giloy.
2. Verified Amazon multi-country affiliate links:
   - Amazon.com (USA & Global): Tag barhiselectus-20
   - Amazon.in (India): Tag barhiselect0a-21
   - Two buttons on every product: "Check Price on Amazon.com (USA & Global)" and "Check Price on Amazon.in (India)"
3. Full stack with Express server.ts, React 18, Vite, Tailwind CSS, Lucide icons, Three.js 3D viewer, and VIP user authentication in data/users.json with scrypt encryption.
4. Animated Wishlist Heart with subtle pulse effect and ripple halo upon item addition.
5. Owner Operations Portal (locked by default, unlock via tejas2026 or ?portal=owner) with live ASIN validator, PA-API sync, and bulk import.`;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-[#070e1b] border border-amber-500/30 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100 font-sans">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#0a1224] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 font-bold flex items-center justify-center shadow-lg shadow-amber-500/25">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight font-serif">
                  BarhiSelect Codebase Export & Migration Center
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {fileList.length || 77} Files Ready
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Download your complete website code or migrate it directly to another Google AI Studio workspace.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Close export modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 pt-2 bg-[#081020] border-b border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('zip')}
            className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'zip'
                ? 'bg-[#0b162c] text-amber-300 border-t-2 border-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Download ZIP (Client-Side)</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'json'
                ? 'bg-[#0b162c] text-teal-300 border-t-2 border-teal-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileJson className="w-4 h-4 text-teal-400" />
            <span>Single JSON Bundle</span>
          </button>

          <button
            onClick={() => setActiveTab('browse')}
            className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'browse'
                ? 'bg-[#0b162c] text-sky-300 border-t-2 border-sky-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="w-4 h-4 text-sky-400" />
            <span>Browse & Copy Any File</span>
          </button>

          <button
            onClick={() => setActiveTab('prompt')}
            className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'prompt'
                ? 'bg-[#0b162c] text-purple-300 border-t-2 border-purple-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4 text-purple-400" />
            <span>AI Studio Rebuild Prompt</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-[#070e1b]">
          {/* TAB 1: ZIP DOWNLOAD */}
          {activeTab === 'zip' && (
            <div className="max-w-2xl mx-auto space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-xl">
                <FolderArchive className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white font-serif">In-Memory Browser ZIP Generator</h3>
                <p className="text-xs text-slate-300 mt-1.5 max-w-lg mx-auto leading-relaxed">
                  Generates and downloads the complete, uncompressed project archive straight out of your browser&apos;s memory via JSZip. This bypasses proxy blocks, iframe sandboxes, and authentication boundaries.
                </p>
              </div>

              {downloadProgress && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs font-mono text-amber-300 animate-pulse">
                  {downloadProgress}
                </div>
              )}

              {zipSuccess && (
                <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-300 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>ZIP successfully generated and downloaded to your computer!</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClientSideZipDownload}
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-95 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4 text-slate-950" />
                  <span>{loading ? 'Packaging Files...' : 'Download Project ZIP Now'}</span>
                </button>

                <a
                  href="/barhiselect-source-code.zip"
                  download="barhiselect-source-code.zip"
                  className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Direct Server Link Fallback</span>
                </a>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-left text-xs space-y-2 text-slate-300">
                <div className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Included In This ZIP:</span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
                  <li>✓ 100% Ayurvedic Catalog with Gold-Grade Shilajit</li>
                  <li>✓ Amazon US (barhiselectus-20) & India (barhiselect0a-21) tags</li>
                  <li>✓ Animated Heart with Pulse Ripple effect in header</li>
                  <li>✓ Full Express backend (server.ts) with Gemini AI & PA-API</li>
                  <li>✓ VIP Member Auth (crypto.scrypt) + data/users.json</li>
                  <li>✓ Owner Operations Portal + ASIN stock availability checker</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: JSON PROJECT BUNDLE */}
          {activeTab === 'json' && (
            <div className="max-w-2xl mx-auto space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-teal-400 flex items-center justify-center mx-auto shadow-xl">
                <FileJson className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white font-serif">Single JSON Project Bundle</h3>
                <p className="text-xs text-slate-300 mt-1.5 max-w-lg mx-auto leading-relaxed">
                  Every file path and complete file content packaged into a single readable, platform-independent JSON document. Works on mobile, tablets, and restricted networks where ZIP downloads are blocked.
                </p>
              </div>

              {jsonSuccess && (
                <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-300 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>JSON Project Bundle downloaded successfully!</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadJsonBundle}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-400 via-teal-500 to-emerald-600 hover:brightness-110 active:scale-95 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-slate-950" />
                  <span>Download barhiselect-codebase-bundle.json</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    navigator.clipboard.writeText(
                      JSON.stringify({ projectName: 'BarhiSelect', files: filesMap }, null, 2)
                    );
                    setCopiedKey('bundle-json');
                    setTimeout(() => setCopiedKey(null), 2500);
                  }}
                  className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {copiedKey === 'bundle-json' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey === 'bundle-json' ? 'Copied Entire JSON!' : 'Copy JSON to Clipboard'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: BROWSE & COPY ANY FILE */}
          {activeTab === 'browse' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[55vh]">
              {/* File List Sidebar */}
              <div className="md:col-span-4 flex flex-col bg-[#050a16] border border-white/10 rounded-xl overflow-hidden">
                <div className="p-2.5 border-b border-white/10 bg-white/[0.02]">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      placeholder="Search files (e.g., App, server, products)..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-black/40 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 text-xs font-mono">
                  {filteredFileList.map((filePath) => (
                    <button
                      key={filePath}
                      type="button"
                      onClick={() => {
                        setSelectedFile(filePath);
                        playPopSound();
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                        selectedFile === filePath
                          ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{filePath}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Code Viewer Panel */}
              <div className="md:col-span-8 flex flex-col bg-black/50 border border-white/10 rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-white/10 bg-[#091122] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-mono font-bold text-white truncate max-w-xs sm:max-w-md">
                      {selectedFile}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyFileContent(filesMap[selectedFile] || '', selectedFile)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedKey === selectedFile ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === selectedFile ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-4 bg-[#040812] font-mono text-xs leading-relaxed text-slate-300 select-all">
                  <pre className="whitespace-pre">
                    {filesMap[selectedFile] || 'Loading file content...'}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: REBUILD PROMPT FOR NEW AI STUDIO */}
          {activeTab === 'prompt' && (
            <div className="max-w-3xl mx-auto space-y-4 py-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Direct Rebuild Prompt for Another Google AI Studio</h3>
                  <p className="text-xs text-slate-400">
                    Paste this instruction prompt into your new Google AI Studio chat to recreate the exact architecture:
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    navigator.clipboard.writeText(newAiStudioRebuildPrompt);
                    setCopiedKey('prompt');
                    setTimeout(() => setCopiedKey(null), 2500);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {copiedKey === 'prompt' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'prompt' ? 'Copied Prompt!' : 'Copy Prompt'}</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-black/60 border border-purple-500/30 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[40vh] overflow-y-auto">
                {newAiStudioRebuildPrompt}
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-1">
                <span className="font-bold text-amber-300">How to use on other AI Studio:</span>
                <ol className="list-decimal list-inside space-y-0.5 text-slate-400 text-[11px]">
                  <li>Start a new project on Google AI Studio.</li>
                  <li>Paste the prompt above or upload the JSON/ZIP generated from this modal.</li>
                  <li>The app will automatically compile with the full Ayurvedic catalog, affiliate routing, and user system.</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 bg-[#060c18] flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>100% Ayurveda Niche · All 77 Source Files Ready</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
