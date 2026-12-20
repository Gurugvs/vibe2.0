import React, { useState, useEffect } from 'react';
import { Settings, Shield, Key, Save, CheckCircle2, AlertTriangle, Keyboard, Command, Sparkles, Sliders, Laptop, Eye, HelpCircle, Check, ArrowRight } from 'lucide-react';
import API from '../../services/api';
import { AdminToast } from '../../components/admin/AdminConfirmModal';
import GlassButton from '../../components/common/GlassButton';

const SHORTCUT_DIRECTORY = [
  {
    category: 'GLOBAL ACTIONS',
    shortcuts: [
      { combo: 'Ctrl + B', label: 'Toggle Sidebar', desc: 'Expand or collapse navigation drawer' },
      { combo: 'Ctrl + K', label: 'Command Palette', desc: 'Open instant action search & jump' },
      { combo: 'Alt + H', label: 'Switch to Live Site', desc: 'Navigate to public website' }
    ]
  },
  {
    category: 'CONTENT CATALOGS',
    shortcuts: [
      { combo: 'Alt + 4', label: 'Movies Manager', desc: 'Jump to Movies catalog' },
      { combo: 'Alt + 5', label: 'Anime Manager', desc: 'Jump to Anime series' },
      { combo: 'Alt + 6', label: 'Music Manager', desc: 'Jump to Audio tracks' },
      { combo: 'Alt + 7', label: 'Games Manager', desc: 'Jump to Interactive games' }
    ]
  },
  {
    category: 'DASHBOARD & FEEDS',
    shortcuts: [
      { combo: 'Alt + 1', label: 'Overview', desc: 'System dashboard overview' },
      { combo: 'Alt + 2', label: 'Analytics', desc: 'Real-time telemetry & trends' },
      { combo: 'Alt + 3', label: 'Activity Logs', desc: 'Audit trail of administrative actions' },
      { combo: 'Alt + 8', label: 'Homepage Layout', desc: 'Curate frontpage hero and trays' },
      { combo: 'Alt + 9', label: 'Categories', desc: 'Manage genres and taxonomy' },
      { combo: 'Alt + 0', label: 'Content Sources', desc: 'Inspect upstream feeds and storage' }
    ]
  },
  {
    category: 'ACCESS & SYSTEM',
    shortcuts: [
      { combo: 'Alt + U', label: 'Users', desc: 'Account management and permissions' },
      { combo: 'Alt + R', label: 'Roles', desc: 'Security groups and RBAC' },
      { combo: 'Alt + S', label: 'Settings', desc: 'Platform settings and integrations' }
    ]
  }
];

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    siteName: 'VIBE',
    tagline: 'One platform. Every vibe.',
    contactEmail: 'contact@vibe.io',
    allowRegistration: true,
    maintenanceMode: false,
    providers: {
      youtubeApiKey: '',
      enableTmdb: true,
      enableJikan: true,
      enableFreeToGame: true
    }
  });

  // Keyboard Shortcuts Manager state
  const [shortcutsConfig, setShortcutsConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('vibe_admin_shortcuts_config');
      return saved ? JSON.parse(saved) : {
        enableShortcuts: true,
        showSidebarShortcutBadges: false,
        enableHoverShortcuts: true
      };
    } catch (e) {
      return {
        enableShortcuts: true,
        showSidebarShortcutBadges: false,
        enableHoverShortcuts: true
      };
    }
  });

  const [testKeyDisplay, setTestKeyDisplay] = useState('');
  const [testResult, setTestResult] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (text, type = 'error') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateShortcutsConfig = (newConf) => {
    setShortcutsConfig(newConf);
    try {
      localStorage.setItem('vibe_admin_shortcuts_config', JSON.stringify(newConf));
      window.dispatchEvent(new CustomEvent('vibe-shortcuts-updated', { detail: newConf }));
    } catch (e) {}
  };

  const handleTestKeyDown = (e) => {
    e.preventDefault();
    const parts = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.metaKey) parts.push('Cmd');
    if (e.shiftKey) parts.push('Shift');
    if (!['Control', 'Alt', 'Meta', 'Shift'].includes(e.key)) {
      parts.push(e.key.toUpperCase());
    }
    const combo = parts.join('+');
    setTestKeyDisplay(combo);

    const map = {
      'Ctrl+B': 'Toggle Sidebar Expansion',
      'Cmd+B': 'Toggle Sidebar Expansion',
      'Ctrl+K': 'Open Command Palette & Quick Jump',
      'Cmd+K': 'Open Command Palette & Quick Jump',
      'Alt+H': 'Switch to Live Public Site',
      'Alt+1': 'Navigate to Overview Dashboard',
      'Alt+2': 'Navigate to Analytics',
      'Alt+3': 'Navigate to Activity Logs',
      'Alt+4': 'Navigate to Movies Catalog',
      'Alt+5': 'Navigate to Anime Catalog',
      'Alt+6': 'Navigate to Music Catalog',
      'Alt+7': 'Navigate to Games Catalog',
      'Alt+8': 'Navigate to Homepage Layout',
      'Alt+9': 'Navigate to Categories & Taxonomy',
      'Alt+0': 'Navigate to Content Sources',
      'Alt+U': 'Navigate to Users Management',
      'Alt+R': 'Navigate to Roles & Permissions',
      'Alt+S': 'Navigate to System Settings'
    };

    setTestResult(map[combo] || 'No action assigned to this key combination');
  };

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/settings');
      if (res.data.success) {
        setSettings(res.data.data);
      }
    } catch (err) {
      console.error('[Settings Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      await API.put('/admin/settings', settings);
      updateShortcutsConfig(shortcutsConfig);
      setStatusMsg('System settings and shortcuts preferences saved successfully');
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 w-full">
      <AdminToast toast={toast} />
      <div className="pb-4 border-b border-[#6D8F63]/25">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#39FF88]" />
          <span>Platform & Integration Settings</span>
        </h2>
        <p className="text-xs text-[#94B88A]">Global branding, security policies, keyboard shortcuts manager, and external provider connections</p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{statusMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Branding */}
        <div className="p-6 rounded-2xl bg-black border border-[#6D8F63]/30 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span>Brand Identity</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Platform Brand Name</label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Brand Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Administrative Contact Email</label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        {/* KEYBOARD SHORTCUTS MANAGER */}
        <div className="p-6 rounded-2xl bg-black/80 border border-emerald-500/30 space-y-5 shadow-[0_0_30px_rgba(16,185,129,0.05)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-[#39FF88]" />
                <span>Keyboard Shortcuts Manager</span>
              </h3>
              <p className="text-xs text-white/50 mt-0.5">
                Customize global hotkeys, configure sidebar shortcut badges, and test bindings
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 self-start sm:self-auto">
              Active Hotkeys: 18
            </span>
          </div>

          {/* Configuration Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/30 transition-all cursor-pointer group">
              <input
                type="checkbox"
                checked={shortcutsConfig.enableShortcuts}
                onChange={(e) => updateShortcutsConfig({
                  ...shortcutsConfig,
                  enableShortcuts: e.target.checked
                })}
                className="mt-0.5 rounded border-white/20 bg-black text-[#39FF88] focus:ring-0"
              />
              <div>
                <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors block">
                  Enable Hotkeys
                </span>
                <span className="text-[11px] text-white/50 leading-relaxed block mt-0.5">
                  Allow Alt & Ctrl key navigation throughout portal
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/30 transition-all cursor-pointer group">
              <input
                type="checkbox"
                checked={shortcutsConfig.enableHoverShortcuts}
                onChange={(e) => updateShortcutsConfig({
                  ...shortcutsConfig,
                  enableHoverShortcuts: e.target.checked
                })}
                className="mt-0.5 rounded border-white/20 bg-black text-[#39FF88] focus:ring-0"
              />
              <div>
                <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors block">
                  Show on Hover
                </span>
                <span className="text-[11px] text-white/50 leading-relaxed block mt-0.5">
                  Reveal hotkey badge when hovering a sidebar item
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/30 transition-all cursor-pointer group">
              <input
                type="checkbox"
                checked={shortcutsConfig.showSidebarShortcutBadges}
                onChange={(e) => updateShortcutsConfig({
                  ...shortcutsConfig,
                  showSidebarShortcutBadges: e.target.checked
                })}
                className="mt-0.5 rounded border-white/20 bg-black text-[#39FF88] focus:ring-0"
              />
              <div>
                <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors block">
                  Always Show in Sidebar
                </span>
                <span className="text-[11px] text-white/50 leading-relaxed block mt-0.5">
                  Permanently display Alt+Key pills on every row
                </span>
              </div>
            </label>
          </div>

          {/* Interactive Live Shortcut Tester */}
          <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/80 flex items-center gap-1.5">
                <Command className="w-3.5 h-3.5 text-emerald-400" />
                <span>Interactive Hotkey Tester</span>
              </span>
              <span className="text-[10px] text-white/60 font-mono">Press any key combination below</span>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                placeholder="Click here and press hotkeys (e.g. Alt+4, Ctrl+B)..."
                value={testKeyDisplay}
                onKeyDown={handleTestKeyDown}
                readOnly
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs font-mono text-emerald-300 placeholder-white/30 focus:outline-none focus:border-emerald-400"
              />
              {testResult && (
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{testResult}</span>
                </div>
              )}
            </div>
          </div>

          {/* Shortcuts Directory Grid */}
          <div className="space-y-3 pt-1">
            <p className="text-[11px] font-bold text-white/60 uppercase tracking-widest font-mono">
              Shortcuts Directory
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SHORTCUT_DIRECTORY.map((sec) => (
                <div key={sec.category} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-2.5">
                  <span className="text-[10px] font-bold text-emerald-400 font-mono tracking-wider">
                    {sec.category}
                  </span>
                  <div className="space-y-1.5">
                    {sec.shortcuts.map((s) => (
                      <div key={s.combo} className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-white/[0.03] transition-colors">
                        <div>
                          <span className="text-white font-medium block">{s.label}</span>
                          <span className="text-[10px] text-white/60 block">{s.desc}</span>
                        </div>
                        <kbd className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-mono font-bold text-emerald-300 shadow-sm ml-2 whitespace-nowrap">
                          {s.combo}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security & Access */}
        <div className="p-6 rounded-2xl bg-black border border-[#6D8F63]/30 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Access Control
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-white block">Allow Public User Registration</span>
                <span className="text-[11px] text-white/50">Permit new user registrations through /register</span>
              </div>
              <input
                type="checkbox"
                checked={settings.allowRegistration}
                onChange={(e) => setSettings({ ...settings, allowRegistration: e.target.checked })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88] focus:ring-0"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-white block">Platform Maintenance Mode</span>
                <span className="text-[11px] text-white/50">Show maintenance banner to non-admin users</span>
              </div>
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88] focus:ring-0"
              />
            </label>
          </div>
        </div>

        {/* Providers & API Integrations */}
        <div className="p-6 rounded-2xl bg-black border border-[#6D8F63]/30 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Key className="w-4 h-4 text-[#39FF88]" />
            <span>External Providers & APIs</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              YouTube Data API Key
            </label>
            <input
              type="password"
              placeholder="Enter YouTube v3 API key..."
              value={settings.providers?.youtubeApiKey || ''}
              onChange={(e) => setSettings({
                ...settings,
                providers: { ...settings.providers, youtubeApiKey: e.target.value }
              })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#6D8F63]/40 text-xs font-mono text-white focus:outline-none"
            />
            <span className="text-[10px] text-white/60 block mt-1">
              Encrypted and protected. Masked when loaded to prevent credential leakage.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.providers?.enableTmdb ?? true}
                onChange={(e) => setSettings({
                  ...settings,
                  providers: { ...settings.providers, enableTmdb: e.target.checked }
                })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
              />
              <span className="text-xs font-semibold text-white">TMDB Metadata</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.providers?.enableJikan ?? true}
                onChange={(e) => setSettings({
                  ...settings,
                  providers: { ...settings.providers, enableJikan: e.target.checked }
                })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
              />
              <span className="text-xs font-semibold text-white">Jikan Anime</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.providers?.enableFreeToGame ?? true}
                onChange={(e) => setSettings({
                  ...settings,
                  providers: { ...settings.providers, enableFreeToGame: e.target.checked }
                })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
              />
              <span className="text-xs font-semibold text-white">Game Catalog</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <GlassButton
            type="submit"
            loading={saving}
            className="px-6 py-2.5 bg-[#39FF88] text-black font-bold shadow-glow-emerald"
          >
            Save All Settings
          </GlassButton>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
