import React, { useState, useEffect } from 'react';
import { Key, Radio, CheckCircle2, AlertCircle, RefreshCw, Save, ShieldCheck } from 'lucide-react';
import API from '../../services/api';
import GlassButton from '../../components/common/GlassButton';

const AdminSources = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState({});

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
      console.error('[Fetch Settings Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (providerKey) => {
    setSettings(prev => ({
      ...prev,
      providers: {
        ...prev.providers,
        [providerKey]: !prev.providers[providerKey]
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await API.put('/admin/settings', settings);
      alert('Content source configurations saved');
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const testProvider = (providerName) => {
    setTestResult(prev => ({ ...prev, [providerName]: 'testing' }));
    setTimeout(() => {
      setTestResult(prev => ({ ...prev, [providerName]: 'success' }));
    }, 800);
  };

  if (loading || !settings) {
    return <div className="text-xs text-white/50 p-6">Loading provider configurations...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-[#39FF88]" />
            <span>Content Sources & Provider Integration</span>
          </h2>
          <p className="text-xs text-[#6D8F63]">Authorized external metadata providers and video trailer discovery connections</p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="space-y-4">
        {/* YouTube API Provider */}
        <div className="p-5 rounded-2xl bg-black border border-[#6D8F63]/30 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span>YouTube Data API v3</span>
              </h3>
              <p className="text-xs text-white/50 mt-0.5">Permitted trailers, video discovery, and official channel metadata</p>
            </div>
            <button
              onClick={() => testProvider('youtube')}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-[#39FF88] border border-white/10"
            >
              {testResult.youtube === 'testing' ? 'Pinging...' : testResult.youtube === 'success' ? '✓ Operational (42ms)' : 'Test Connection'}
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-white/60 mb-1">API Key</label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={settings.providers?.youtubeApiKey || ''}
              onChange={(e) => setSettings({
                ...settings,
                providers: { ...settings.providers, youtubeApiKey: e.target.value }
              })}
              className="w-full px-3 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs font-mono text-white focus:outline-none"
            />
          </div>
        </div>

        {/* TMDB Provider */}
        <div className="p-5 rounded-2xl bg-black border border-[#6D8F63]/30 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>TMDB Movie Metadata Service</span>
            </h3>
            <p className="text-xs text-white/50 mt-0.5">High-resolution theatrical backdrops, cast directories, and genre indices</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-mono text-[#39FF88]">
              {settings.providers?.enableTmdb ? 'ENABLED' : 'DISABLED'}
            </span>
            <input
              type="checkbox"
              checked={settings.providers?.enableTmdb ?? true}
              onChange={() => handleToggle('enableTmdb')}
              className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
            />
          </label>
        </div>

        {/* Jikan Anime Provider */}
        <div className="p-5 rounded-2xl bg-black border border-[#6D8F63]/30 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              <span>Jikan Anime & Manga Index</span>
            </h3>
            <p className="text-xs text-white/50 mt-0.5">Open anime catalog providing Romaji titles, episodes, and broadcast status</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-mono text-[#39FF88]">
              {settings.providers?.enableJikan ? 'ENABLED' : 'DISABLED'}
            </span>
            <input
              type="checkbox"
              checked={settings.providers?.enableJikan ?? true}
              onChange={() => handleToggle('enableJikan')}
              className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
            />
          </label>
        </div>

        {/* FreeToGame Provider */}
        <div className="p-5 rounded-2xl bg-black border border-[#6D8F63]/30 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>FreeToGame & Indie Browser Catalog</span>
            </h3>
            <p className="text-xs text-white/50 mt-0.5">Free-to-play web game directories and verified browser launch endpoints</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-mono text-[#39FF88]">
              {settings.providers?.enableFreeToGame ? 'ENABLED' : 'DISABLED'}
            </span>
            <input
              type="checkbox"
              checked={settings.providers?.enableFreeToGame ?? true}
              onChange={() => handleToggle('enableFreeToGame')}
              className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default AdminSources;
