import React, { useState, useEffect } from 'react';
import { Users, Search, Shield, Ban, CheckCircle, Edit, UserCheck } from 'lucide-react';
import API from '../../services/api';
import AdminConfirmModal, { AdminToast } from '../../components/admin/AdminConfirmModal';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Role Edit Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('user');
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 250);
    return () => clearTimeout(timer);
  }, [roleFilter, search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (search) params.append('search', search);

      const res = await API.get(`/admin/users?${params.toString()}`);
      if (res.data.success) {
        setUsers(res.data.data);
        setTotal(res.data.total);
      } else {
        setError('Failed to load users.');
      }
    } catch (err) {
      console.error('[Admin Users Fetch Error]', err);
      setError(err.response?.data?.message || 'Failed to load user accounts.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleUpdateRole = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await API.put(`/admin/users/${selectedUser._id}/role`, { role: newRole });
      setSelectedUser(null);
      showToast(`Updated role for ${selectedUser.name}`);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update role', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleSuspend = (user) => {
    setConfirmUser(user);
  };

  const confirmToggleSuspend = async () => {
    if (!confirmUser) return;
    try {
      await API.put(`/admin/users/${confirmUser._id}/suspend`);
      showToast(`${confirmUser.name} ${confirmUser.isSuspended ? 'reactivated' : 'suspended'}`);
      setConfirmUser(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to toggle account status', 'error');
      setConfirmUser(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminToast toast={toast} />
      <AdminConfirmModal
        isOpen={!!confirmUser}
        title={confirmUser?.isSuspended ? 'Reactivate User' : 'Suspend User'}
        message={`Are you sure you want to ${confirmUser?.isSuspended ? 'reactivate' : 'suspend'} ${confirmUser?.name}?`}
        confirmText={confirmUser?.isSuspended ? 'Reactivate' : 'Suspend'}
        danger={!confirmUser?.isSuspended}
        onConfirm={confirmToggleSuspend}
        onCancel={() => setConfirmUser(null)}
      />
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#39FF88]" />
            <span>User Management ({total})</span>
          </h2>
          <p className="text-xs text-[#94B88A]">Review, assign roles, and manage account statuses</p>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#39FF88]"
            />
          </form>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="moderator">Moderator</option>
            <option value="content_manager">Content Manager</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3">
          <span className="text-xs text-red-200 font-semibold">{error}</span>
          <button
            type="button"
            onClick={fetchUsers}
            className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-xs font-bold text-red-200 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Users Table */}
      <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6D8F63]/10 border-b border-[#6D8F63]/20 text-[#39FF88] uppercase tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Joined Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover border border-[#6D8F63]/40"
                    />
                    <div>
                      <p className="font-bold text-white">{u.name}</p>
                      <p className="text-[11px] text-white/50">{u.email}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono uppercase font-bold text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#39FF88]">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {u.isSuspended ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                        Suspended
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/30">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-white/50 font-mono">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => { setSelectedUser(u); setNewRole(u.role); }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Change Role"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    {u.role !== 'super_admin' && (
                      <button
                        onClick={() => handleToggleSuspend(u)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          u.isSuspended
                            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                        }`}
                        title={u.isSuspended ? 'Reactivate' : 'Suspend'}
                      >
                        {u.isSuspended ? <CheckCircle className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Change Modal */}
      {selectedUser && (
        <GlassModal
          isOpen={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title={`Edit Role: ${selectedUser.name}`}
        >
          <form onSubmit={handleUpdateRole} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Select System Role
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black border border-[#6D8F63]/40 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#39FF88]"
              >
                <option value="user">User (Standard Access)</option>
                <option value="moderator">Moderator (Community & Review)</option>
                <option value="content_manager">Content Manager (Media Editor)</option>
                <option value="admin">Admin (System Access)</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white"
              >
                Cancel
              </button>
              <GlassButton type="submit" loading={actionLoading} size="sm">
                Update Role
              </GlassButton>
            </div>
          </form>
        </GlassModal>
      )}
    </div>
  );
};

export default AdminUsers;
