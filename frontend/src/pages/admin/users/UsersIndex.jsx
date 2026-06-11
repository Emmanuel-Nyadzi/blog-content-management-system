import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Shield, Trash2, UserCheck, UserX } from 'lucide-react';
import { userService } from '@/services/userService';
import { formatDate, getErrorMessage } from '@/utils/helpers';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

export default function UsersIndex() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [roleValue, setRoleValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const page = parseInt(searchParams.get('page') || '1', 10);

  const fetchUsers = useCallback(() => {
    setLoading(true);
    userService.list({ page, search, per_page: 20 })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleActive = async (user) => {
    try {
      await userService.update(user.id, { is_active: !user.is_active });
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}.`);
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRoleUpdate = async () => {
    if (!editUser || !roleValue) return;
    setSaving(true);
    try {
      await userService.update(editUser.id, { role_id: parseInt(roleValue, 10) });
      toast.success('Role updated.');
      setEditUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await userService.delete(deleteId);
      toast.success('User deleted.');
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Users</h1>
      </div>

      <div className="table-toolbar">
        <input
          type="search"
          placeholder="Search users…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="toolbar-search"
        />
      </div>

      {loading ? <Spinner /> : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Posts</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {result?.data?.length === 0
                ? <tr><td colSpan={7} className="empty-cell">No users found.</td></tr>
                : result?.data?.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar sm">
                          {user.avatar
                            ? <img src={user.avatar} alt={user.name} />
                            : <span>{user.name[0]}</span>
                          }
                        </div>
                        <div>
                          <span className="user-name">{user.name}</span>
                          <span className="user-username">@{user.username}</span>
                        </div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className="role-badge">{user.role?.display_name}</span>
                    </td>
                    <td>{user.post_count || 0}</td>
                    <td>
                      <span className={`status-dot ${user.is_active ? 'active' : 'inactive'}`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{formatDate(user.created_at, 'MMM d, yyyy')}</td>
                    <td className="td-actions">
                      <button
                        className="action-btn"
                        title={user.is_active ? 'Deactivate' : 'Activate'}
                        onClick={() => handleToggleActive(user)}
                      >
                        {user.is_active ? <UserX size={15} /> : <UserCheck size={15} />}
                      </button>
                      <button
                        className="action-btn"
                        title="Change role"
                        onClick={() => { setEditUser(user); setRoleValue(String(user.role?.id || '')); }}
                      >
                        <Shield size={15} />
                      </button>
                      <button
                        className="action-btn danger"
                        title="Delete"
                        onClick={() => setDeleteId(user.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={result?.meta} onPageChange={(p) => setSearchParams({ page: String(p) })} />

      {/* Role edit modal */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Change Role" size="sm">
        <div className="form-group">
          <label>Role for {editUser?.name}</label>
          <select value={roleValue} onChange={(e) => setRoleValue(e.target.value)}>
            <option value="1">Administrator</option>
            <option value="2">Editor</option>
            <option value="3">User</option>
          </select>
        </div>
        <div className="modal-footer-actions">
          <button className="btn btn-ghost" onClick={() => setEditUser(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleRoleUpdate} disabled={saving}>
            {saving ? 'Saving…' : 'Update Role'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="Permanently delete this user? Their posts will remain but be unassigned."
      />
    </div>
  );
}
