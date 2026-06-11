import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { postService } from '@/services/postService';
import { formatDate, getErrorMessage } from '@/utils/helpers';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  published: '#10B981',
  draft: '#6B7280',
  scheduled: '#3B82F6',
  archived: '#F59E0B',
};

export default function PostsIndex() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');

  const page   = parseInt(searchParams.get('page') || '1', 10);
  const status = searchParams.get('status') || '';

  const fetchPosts = useCallback(() => {
    setLoading(true);
    postService.adminList({ page, status, search, per_page: 15 })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [page, status, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleDelete = async () => {
    try {
      await postService.delete(deleteId);
      toast.success('Post deleted.');
      fetchPosts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Posts</h1>
        <Link to="/admin/posts/new" className="btn btn-primary">
          <Plus size={16} /> New Post
        </Link>
      </div>

      {/* Filters */}
      <div className="table-toolbar">
        <input
          type="search"
          placeholder="Search posts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="toolbar-search"
        />
        <div className="filter-tabs">
          {['', 'published', 'draft', 'scheduled', 'archived'].map((s) => (
            <button
              key={s}
              className={`filter-tab ${status === s ? 'active' : ''}`}
              onClick={() => setSearchParams({ status: s, page: '1' })}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Views</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result?.data?.length === 0 ? (
                  <tr><td colSpan={7} className="empty-cell">No posts found.</td></tr>
                ) : result?.data?.map((post) => (
                  <tr key={post.id}>
                    <td className="td-title">
                      <Link to={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
                    </td>
                    <td>{post.author?.name}</td>
                    <td>{post.category?.name || '—'}</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{ backgroundColor: STATUS_COLORS[post.status] + '20', color: STATUS_COLORS[post.status] }}
                      >
                        {post.status}
                      </span>
                    </td>
                    <td>{formatDate(post.created_at, 'MMM d, yyyy')}</td>
                    <td>{post.view_count?.toLocaleString()}</td>
                    <td className="td-actions">
                      {post.status === 'published' && (
                        <Link to={`/blog/${post.slug}`} className="action-btn" title="View" target="_blank">
                          <Eye size={15} />
                        </Link>
                      )}
                      <Link to={`/admin/posts/${post.id}/edit`} className="action-btn" title="Edit">
                        <Edit2 size={15} />
                      </Link>
                      <button
                        className="action-btn danger"
                        title="Delete"
                        onClick={() => setDeleteId(post.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={result?.meta} onPageChange={(p) => setSearchParams({ status, page: String(p) })} />
        </>
      )}

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmLabel="Delete Post"
      />
    </div>
  );
}
