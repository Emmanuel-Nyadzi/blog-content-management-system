import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Clock, Eye, Tag, ArrowLeft } from 'lucide-react';
import { postService } from '@/services/postService';
import { commentService } from '@/services/commentService';
import { useAuth } from '@/context/AuthContext';
import { formatDate, getErrorMessage } from '@/utils/helpers';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import CommentSection from '@/components/blog/CommentSection';
import toast from 'react-hot-toast';

export default function PostDetail() {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    postService
      .get(slug)
      .then(setPost)
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner fullPage />;
  if (notFound) return <Navigate to="/blog" replace />;
  if (!post) return null;

  return (
    <article className="post-detail">
      <div className="container container-narrow">
        {/* Back */}
        <Link to="/blog" className="back-link">
          <ArrowLeft size={16} /> Back to articles
        </Link>

        {/* Header */}
        <header className="post-header">
          {post.category && (
            <Link to={`/category/${post.category.slug}`}>
              <Badge color={post.category.color}>{post.category.name}</Badge>
            </Link>
          )}
          <h1 className="post-title">{post.title}</h1>

          <div className="post-meta">
            {post.author && (
              <div className="post-author">
                <div className="author-avatar lg">
                  {post.author.avatar
                    ? <img src={post.author.avatar} alt={post.author.name} />
                    : <span>{post.author.name[0]}</span>
                  }
                </div>
                <div>
                  <span className="author-name">{post.author.name}</span>
                  <span className="post-date">
                    <Clock size={13} /> {formatDate(post.published_at)}
                  </span>
                </div>
              </div>
            )}
            <div className="post-stats">
              <span><Eye size={14} /> {post.view_count?.toLocaleString()} views</span>
            </div>
          </div>
        </header>

        {/* Featured image */}
        {post.featured_image && (
          <div className="post-cover">
            <img
              src={post.featured_image.url}
              alt={post.featured_image.alt_text || post.title}
            />
            {post.featured_image.caption && (
              <figcaption>{post.featured_image.caption}</figcaption>
            )}
          </div>
        )}

        {/* Content */}
        <div
          className="post-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="post-tags">
            <Tag size={14} />
            {post.tags.map((tag) => (
              <Link key={tag.id} to={`/blog?tag=${tag.slug}`} className="tag-link">
                {tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Comments */}
        {post.allow_comments && (
          <CommentSection postSlug={slug} postId={post.id} />
        )}
      </div>
    </article>
  );
}
