import React, { useState, useEffect } from 'react';
import { History, Shield, Clock, Search } from 'lucide-react';
import API from '../../services/api';

const AdminActivity = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const res = await API.get('/admin/activity');
        if (res.data.success) {
          setLogs(res.data.data);
        }
      } catch (err) {
        console.error('[Activity Logs Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(l =>
    (l.action || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.admin?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.targetType || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-[#39FF88]" />
            <span>Administrative Audit Activity ({logs.length})</span>
          </h2>
          <p className="text-xs text-[#6D8F63]">Immutable log of administrative mutations, creations, and updates</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search actions or admin..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#39FF88]"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6D8F63]/10 border-b border-[#6D8F63]/20 text-[#39FF88] uppercase tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Admin Operator</th>
                <th className="py-3 px-4">Target Resource</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {filteredLogs.map((log) => (
                <tr key={log._id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 font-bold text-[#39FF88]">{log.action}</td>
                  <td className="py-3 px-4 text-white font-sans">
                    <span className="font-semibold">{log.admin?.name || 'Super Admin'}</span>
                    <span className="text-[10px] text-white/40 block font-mono">{log.admin?.email}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white">
                      {log.targetType}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-white/60 font-sans text-[11px] max-w-xs truncate">
                    {JSON.stringify(log.details)}
                  </td>
                  <td className="py-3 px-4 text-right text-white/40">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminActivity;
