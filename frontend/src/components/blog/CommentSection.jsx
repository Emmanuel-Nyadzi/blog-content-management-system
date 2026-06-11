import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MessageSquare } from 'lucide-react';
import { commentService } from '@/services/commentService';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime, getErrorMessage } from '@/utils/helpers';
import Spinner from '@/components/ui/Spinner';
import Pagination from '@/components/ui/Pagination';
import toast from 'react-hot-toast';

function CommentItem({ comment, depth = 0 }) {
  return (
    <div className={`comment-item depth-${depth}`}>
      <div className="comment-avatar">
        {comment.user?.avatar
          ? <img src={comment.user.avatar} alt={comment.author_name} />
          : <span>{comment.author_name?.[0]?.toUpperCase()}</span>
        }
      </div>
      <div className="comment-body">
        <div className="comment-header">
          <strong className="comment-author">{comment.author_name}</strong>
          <span className="comment-date">{formatDateTime(comment.created_at)}</span>
        </div>
        <p className="comment-text">{comment.content}</p>
        {comment.replies?.map((reply) => (
          <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
        ))}
      </div>
    </div>
  );
}

export default function CommentSection({ postSlug, postId }) {
  const { isAuthenticated, user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchComments = () => {
    setLoading(true);
    commentService.listForPost(postSlug, { page })
      .then(setResult)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchComments(); }, [page]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await commentService.create({ ...data, post_id: postId });
      toast.success('Comment submitted! It will appear after moderation.');
      reset();
      fetchComments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="comment-section">
      <h3 className="comments-title">
        <MessageSquare size={20} />
        Comments {result?.meta?.total != null ? `(${result.meta.total})` : ''}
      </h3>

      {/* Comment form */}
      <div className="comment-form-wrapper">
        <h4>{isAuthenticated ? `Comment as ${user?.name}` : 'Leave a comment'}</h4>
        <form onSubmit={handleSubmit(onSubmit)} className="comment-form">
          {!isAuthenticated && (
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input {...register('guest_name', { required: 'Name required.' })} placeholder="Your name" />
                {errors.guest_name && <span className="field-error">{errors.guest_name.message}</span>}
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" {...register('guest_email', { required: 'Email required.' })} placeholder="your@email.com" />
                {errors.guest_email && <span className="field-error">{errors.guest_email.message}</span>}
              </div>
            </div>
          )}
          <div className="form-group">
            <label>Comment *</label>
            <textarea
              rows={4}
              placeholder="Share your thoughts…"
              {...register('content', { required: 'Comment required.', minLength: { value: 3, message: 'Too short.' } })}
            />
            {errors.content && <span className="field-error">{errors.content.message}</span>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      </div>

      {/* Comment list */}
      {loading ? (
        <Spinner />
      ) : result?.data?.length === 0 ? (
        <p className="no-comments">No comments yet. Be the first!</p>
      ) : (
        <>
          <div className="comments-list">
            {result.data.map((c) => <CommentItem key={c.id} comment={c} />)}
          </div>
          <Pagination meta={result.meta} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}
