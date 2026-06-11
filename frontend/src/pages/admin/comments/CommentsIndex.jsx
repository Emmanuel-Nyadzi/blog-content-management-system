import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, X, AlertTriangle, Trash2 } from 'lucide-react';
import { commentService } from '@/services/commentService';
import { formatDateTime, getErrorMessage } from '@/utils/helpers';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

const STATUS_ACTIONS = {
  pending:  [{ label: 'Approve', status: 'approved', icon: Check }, { label: 'Spam', status: 'spam', icon: AlertTriangle }],
  approved: [{ label: 'Unapprove', status: 'pending', icon: X }],
  spam:     [{ label: 'Approve', status: 'approved', icon: Check }],
};

export default function CommentsIndex() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const page   = parseInt(searchParams.get('page') || '1', 10);
  const status = searchParams.get('status') || 'pending';

  const fetchComments = useCallback(() => {
    setLoading(true);
    commentService.adminList({ page, status, per_page: 20 })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const handleStatus = async (id, newStatus) => {
    try {
      await commentService.updateStatus(id, newStatus);
      toast.success(`Comment marked as ${newStatus}.`);
      fetchComments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    try {
      await commentService.delete(deleteId);
      toast.success('Comment deleted.');
      fetchComments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Comments</h1>
      </div>

      <div className="filter-tabs">
        {['pending', 'approved', 'spam', 'trash', ''].map((s) => (
          <button
            key={s || 'all'}
            className={`filter-tab ${status === s ? 'active' : ''}`}
            onClick={() => setSearchParams({ status: s, page: '1' })}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <div className="comments-admin-list">
          {result?.data?.length === 0 ? (
            <div className="empty-state">No comments found.</div>
          ) : result?.data?.map((comment) => (
            <div key={comment.id} className="comment-admin-item">
              <div className="comment-admin-meta">
                <strong>{comment.author_name}</strong>
                <span>on <em>{comment.post?.title}</em></span>
                <span className="comment-date">{formatDateTime(comment.created_at)}</span>
                <span className={`status-badge status-${comment.status}`}>{comment.status}</span>
              </div>
              <p className="comment-admin-content">{comment.content}</p>
              <div className="comment-admin-actions">
                {(STATUS_ACTIONS[comment.status] || []).map(({ label, status: s, icon: Icon }) => (
                  <button
                    key={s}
                    className="btn btn-ghost btn-xs"
                    onClick={() => handleStatus(comment.id, s)}
                  >
                    <Icon size={13} /> {label}
                  </button>
                ))}
                <button
                  className="btn btn-ghost btn-xs danger"
                  onClick={() => setDeleteId(comment.id)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination meta={result?.meta} onPageChange={(p) => setSearchParams({ status, page: String(p) })} />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Comment"
        message="Permanently delete this comment?"
      />
    </div>
  );
}
