import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Check, Layers, Code, Copy, Info } from 'lucide-react';
import FloatingNavigationDock from '../../components/navigation/FloatingNavigationDock';

const DockPreviewPage = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [lastAction, setLastAction] = useState('None (Ready)');
  const [copied, setCopied] = useState(false);

  const handleHome = () => {
    setActiveTab('home');
    setLastAction('Home Activated');
  };

  const handleCreate = () => {
    setActiveTab('create');
    setLastAction('Create (+) Triggered — Open Creation Flow');
  };

  const handleProfile = () => {
    setActiveTab('profile');
    setLastAction('Profile Activated');
  };

  const codeSnippet = `<FloatingNavigationDock
  activeAction="${activeTab}"
  onHome={() => console.log('Home')}
  onCreate={() => console.log('Create')}
  onProfile={() => console.log('Profile')}
/>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(codeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden"
      style={{
        backgroundColor: '#20232B',
        backgroundImage: 'radial-gradient(circle at 50% 50%, #292D37 0%, #20232B 55%, #1B1E26 100%)'
      }}
    >
      {/* Top Header Bar */}
      <header className="relative z-20 w-full px-6 sm:px-12 py-6 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-all backdrop-blur-md"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to App</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-white/40">Status:</span>
          <span className="text-xs font-mono font-bold text-[#C9EFFF] px-2.5 py-0.5 rounded-full bg-[#C9EFFF]/10 border border-[#C9EFFF]/20">
            {lastAction}
          </span>
        </div>
      </header>

      {/* Main Canvas Area: Centers the Floating Iridescent Dock identically to the reference composition */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-4 py-8">
        <div className="w-full max-w-5xl flex flex-col items-center justify-center">
          {/* Reference Canvas Dock */}
          <FloatingNavigationDock
            activeAction={activeTab}
            onHome={handleHome}
            onCreate={handleCreate}
            onProfile={handleProfile}
            className="w-full my-auto"
          />
        </div>
      </main>

      {/* Bottom Tool Drawer */}
      <footer className="relative z-20 w-full px-6 sm:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 bg-black/20 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs text-white/60">
          <Sparkles className="w-4 h-4 text-[#C9EFFF]" />
          <span>Floating Iridescent Navigation Dock — 3D Pearl Sphere Recreation</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSX'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default DockPreviewPage;
