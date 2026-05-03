import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Users, Briefcase, Calendar, Star, CheckCircle, XCircle, Eye, ToggleLeft } from 'lucide-react';
import { adminAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import { PageLoader } from '../../components/common/Loading';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');

  const loadStats = async () => {
    try {
      const { data } = await adminAPI.getStats();
      setStats(data);
    } catch { toast.error('Failed to load stats'); }
  };

  const loadUsers = async () => {
    try {
      const params = {};
      if (userSearch) params.search = userSearch;
      if (userRole) params.role = userRole;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.users || []);
    } catch { toast.error('Failed to load users'); }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadStats();
      await loadUsers();
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab, userSearch, userRole]);

  const handleToggleUser = async (id) => {
    try {
      const { data } = await adminAPI.toggleUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: data.user.is_active } : u));
      toast.success(`User ${data.user.is_active ? 'activated' : 'deactivated'}`);
    } catch { toast.error('Failed'); }
  };

  const handleVerifyProvider = async (id, action) => {
    try {
      await adminAPI.verifyProvider(id, action);
      toast.success(`Provider ${action === 'approve' ? 'verified' : 'rejected'}!`);
      await loadStats();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Admin Panel</h1>
          <p className="text-surface-800/50 text-sm">Manage the Lokalify platform</p>
        </div>
        <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white font-bold">A</div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Users, label: 'Users', value: stats.stats.users, color: 'text-blue-500 bg-blue-50' },
            { icon: Briefcase, label: 'Providers', value: stats.stats.providers, color: 'text-green-500 bg-green-50' },
            { icon: Calendar, label: 'Bookings', value: stats.stats.bookings, color: 'text-purple-500 bg-purple-50' },
            { icon: Star, label: 'Reviews', value: stats.stats.reviews, color: 'text-amber-500 bg-amber-50' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-4">
              <div className={`w-9 h-9 ${color.split(' ')[1]} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={18} className={color.split(' ')[0]} />
              </div>
              <div className="text-2xl font-bold text-surface-900">{value?.toLocaleString()}</div>
              <div className="text-xs text-surface-800/50">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 rounded-xl mb-6 overflow-x-auto">
        {['overview', 'verifications', 'users'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-shrink-0 py-2 px-4 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-800/60'}`}>
            {t}
            {t === 'verifications' && stats?.pendingVerifications?.length > 0 && (
              <span className="ml-1.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full inline-flex items-center justify-center">
                {stats.pendingVerifications.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="animate-fade-in space-y-4">
          <div className="card p-5">
            <h3 className="font-bold text-surface-900 mb-4 text-sm">Recent Providers</h3>
            {stats?.recentProviders?.length === 0 ? (
              <p className="text-surface-800/50 text-sm">No providers yet</p>
            ) : (
              <div className="space-y-2">
                {stats?.recentProviders?.map(p => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-surface-100 last:border-0">
                    <div>
                      <p className="font-medium text-surface-900 text-sm">{p.name}</p>
                      <p className="text-xs text-surface-800/40">{p.category_name} · {p.phone}</p>
                    </div>
                    <p className="text-xs text-surface-800/40">{formatDate(p.created_at)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Verifications */}
      {tab === 'verifications' && (
        <div className="animate-fade-in">
          {!stats?.pendingVerifications?.length ? (
            <div className="card p-12 text-center">
              <CheckCircle size={40} className="text-green-400 mx-auto mb-3" />
              <p className="font-semibold text-surface-900">All caught up!</p>
              <p className="text-sm text-surface-800/50">No pending verifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.pendingVerifications.map(p => (
                <div key={p.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="font-semibold text-surface-900">{p.name}</p>
                      <p className="text-sm text-surface-800/50">{p.phone}</p>
                      <p className="text-xs text-surface-800/40 mt-0.5">Submitted {formatDate(p.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.id_document_url && (
                        <a href={`${process.env.REACT_APP_API_URL?.replace('/api','')}${p.id_document_url}`}
                          target="_blank" rel="noreferrer"
                          className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-600 px-2 py-1 border border-brand-200 rounded-lg">
                          <Eye size={12} /> View Doc
                        </a>
                      )}
                      <button onClick={() => handleVerifyProvider(p.id, 'approve')}
                        className="flex items-center gap-1 text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 font-medium">
                        <CheckCircle size={12} /> Approve
                      </button>
                      <button onClick={() => handleVerifyProvider(p.id, 'reject')}
                        className="flex items-center gap-1 text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium border border-red-200">
                        <XCircle size={12} /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="animate-fade-in">
          <div className="flex gap-3 mb-4 flex-wrap">
            <input
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              placeholder="Search by name or phone..."
              className="input-field flex-1 min-w-48 py-2"
            />
            <select value={userRole} onChange={e => setUserRole(e.target.value)} className="input-field w-auto py-2">
              <option value="">All roles</option>
              <option value="user">User</option>
              <option value="provider">Provider</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-50 border-b border-surface-200">
                <tr>
                  {['Name', 'Phone', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-surface-800/60 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} className={`border-b border-surface-100 last:border-0 ${i % 2 === 0 ? '' : 'bg-surface-50/50'}`}>
                    <td className="px-4 py-3 font-medium text-surface-900">{u.name}</td>
                    <td className="px-4 py-3 text-surface-800/60">{u.phone}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        u.role === 'admin' ? 'bg-red-50 text-red-600' :
                        u.role === 'provider' ? 'bg-blue-50 text-blue-600' : 'bg-surface-100 text-surface-700'
                      }`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-surface-800/40 text-xs">{formatDate(u.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.is_active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-500'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggleUser(u.id)}
                        className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border font-medium transition-colors ${
                          u.is_active ? 'text-red-500 border-red-200 hover:bg-red-50' : 'text-green-600 border-green-200 hover:bg-green-50'
                        }`}>
                        <ToggleLeft size={12} /> {u.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-8 text-surface-800/40 text-sm">No users found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
