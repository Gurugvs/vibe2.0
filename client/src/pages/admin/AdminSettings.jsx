import React, { useState, useEffect } from 'react';
import { Settings, Shield, Key, Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import API from '../../services/api';
import GlassButton from '../../components/common/GlassButton';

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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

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
      setStatusMsg('System settings saved successfully');
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="pb-4 border-b border-[#6D8F63]/25">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#39FF88]" />
          <span>Platform & Integration Settings</span>
        </h2>
        <p className="text-xs text-[#6D8F63]">Global branding, security policies, and external provider connections</p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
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
            <span className="text-[10px] text-white/40 block mt-1">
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
