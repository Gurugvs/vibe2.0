import React from 'react';
import { Shield, Check, X, ShieldAlert, Lock, AlertTriangle } from 'lucide-react';

const PERMISSIONS = [
  { key: 'users', label: 'Manage Platform Users & Roles', super: true, admin: true, manager: false, mod: false, user: false },
  { key: 'movies', label: 'Movies CRUD & Video Streams', super: true, admin: true, manager: true, mod: false, user: false },
  { key: 'anime', label: 'Anime CRUD & Episode Lists', super: true, admin: true, manager: true, mod: false, user: false },
  { key: 'music', label: 'Music CRUD & Audio Streams', super: true, admin: true, manager: true, mod: false, user: false },
  { key: 'games', label: 'Games CRUD & Playable Engines', super: true, admin: true, manager: true, mod: false, user: false },
  { key: 'homepage', label: 'Homepage Banners & Layout Order', super: true, admin: true, manager: true, mod: false, user: false },
  { key: 'categories', label: 'Taxonomy & Category Editor', super: true, admin: true, manager: true, mod: false, user: false },
  { key: 'sources', label: 'Content Sources & API Key Config', super: true, admin: true, manager: false, mod: false, user: false },
  { key: 'analytics', label: 'Telemetry & View Analytics', super: true, admin: true, manager: true, mod: true, user: false },
  { key: 'audit', label: 'Immutable Audit Activity Logs', super: true, admin: true, manager: false, mod: false, user: false },
  { key: 'settings', label: 'System Settings & Maintenance Mode', super: true, admin: true, manager: false, mod: false, user: false }
];

const AdminRoles = () => {
  return (
    <div className="space-y-8 max-w-5xl">
      <div className="pb-4 border-b border-[#6D8F63]/25">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#39FF88]" />
          <span>Roles & Security Permissions Matrix</span>
        </h2>
        <p className="text-xs text-[#6D8F63]">Role-Based Access Control (RBAC) rules enforced across all backend mutation endpoints</p>
      </div>

      {/* Security alert card */}
      <div className="p-4 rounded-2xl bg-[#6D8F63]/10 border border-[#6D8F63]/30 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#39FF88] flex-shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-bold text-white">Privilege Escalation Protection</p>
          <p className="text-white/60 leading-relaxed">
            The <code className="text-[#39FF88] font-mono">super_admin</code> role is protected against demotion, deletion, or suspension. Only authenticated Super Administrators can grant administrative rights or alter sensitive system configurations.
          </p>
        </div>
      </div>

      {/* Permissions Matrix Table */}
      <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6D8F63]/10 border-b border-[#6D8F63]/20 text-[#39FF88] uppercase tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Permission / Capability</th>
                <th className="py-3 px-4 text-center">Super Admin</th>
                <th className="py-3 px-4 text-center">Admin</th>
                <th className="py-3 px-4 text-center">Content Mgr</th>
                <th className="py-3 px-4 text-center">Moderator</th>
                <th className="py-3 px-4 text-center">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {PERMISSIONS.map((p) => (
                <tr key={p.key} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 font-semibold text-white">{p.label}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex p-1 rounded-md bg-[#39FF88]/20 text-[#39FF88]">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {p.admin ? (
                      <span className="inline-flex p-1 rounded-md bg-[#39FF88]/20 text-[#39FF88]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex p-1 rounded-md bg-white/5 text-white/30">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {p.manager ? (
                      <span className="inline-flex p-1 rounded-md bg-[#39FF88]/20 text-[#39FF88]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex p-1 rounded-md bg-white/5 text-white/30">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {p.mod ? (
                      <span className="inline-flex p-1 rounded-md bg-[#39FF88]/20 text-[#39FF88]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex p-1 rounded-md bg-white/5 text-white/30">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex p-1 rounded-md bg-white/5 text-white/20">
                      <X className="w-3.5 h-3.5" />
                    </span>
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

export default AdminRoles;
