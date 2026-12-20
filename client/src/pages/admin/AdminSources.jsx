import React, { useState, useEffect } from 'react';
import { Key, Radio, CheckCircle2, AlertCircle, RefreshCw, Save, ShieldCheck } from 'lucide-react';
import API from '../../services/api';
import GlassButton from '../../components/common/GlassButton';

const AdminSources = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState({});
  const [statusMsg, setStatusMsg] = useState(null);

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
    setStatusMsg(null);
    try {
      await API.put('/admin/settings', settings);
      setStatusMsg({ type: 'success', text: 'Content source configurations saved' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const testProvider = async (providerName) => {
    setTestResult(prev => ({ ...prev, [providerName]: { status: 'testing', message: 'Pinging...' } }));
    try {
      const payload = { provider: providerName };
      if (providerName === 'youtube') {
        payload.apiKey = settings?.providers?.youtubeApiKey || '';
      }
      const res = await API.post('/admin/sources/test', payload);
      setTestResult(prev => ({
        ...prev,
        [providerName]: { status: 'success', message: res.data?.message || 'Operational' }
      }));
    } catch (err) {
      setTestResult(prev => ({
        ...prev,
        [providerName]: {
          status: 'error',
          message: err.response?.data?.message || 'Connection test failed'
        }
      }));
    }
  };

  if (loading || !settings) {
    return <div className="text-xs text-white/50 p-6">Loading provider configurations...</div>;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-[#39FF88]" />
            <span>Content Sources & Provider Integration</span>
          </h2>
          <p className="text-xs text-[#94B88A]">Authorized external metadata providers and video trailer discovery connections</p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {statusMsg && (
        <div className={`px-4 py-2.5 rounded-xl text-xs font-semibold border ${
          statusMsg.type === 'error'
            ? 'bg-red-500/10 border-red-500/30 text-red-300'
            : 'bg-[#39FF88]/10 border-[#39FF88]/30 text-[#39FF88]'
        }`}>
          {statusMsg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
              type="button"
              onClick={() => testProvider('youtube')}
              className={`px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono border border-white/10 ${
                testResult.youtube?.status === 'error' ? 'text-red-400 border-red-500/30' : 'text-[#39FF88]'
              }`}
            >
              {testResult.youtube?.status === 'testing'
                ? 'Pinging...'
                : testResult.youtube?.status === 'success'
                  ? `✓ ${testResult.youtube.message}`
                  : testResult.youtube?.status === 'error'
                    ? `✕ ${testResult.youtube.message}`
                    : 'Test Connection'}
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
