import { Link } from 'react-router-dom';
import { Clock, MessageSquare, Eye } from 'lucide-react';
import { formatDate } from '@/utils/helpers';
import Badge from '@/components/ui/Badge';

export default function PostCard({ post, featured = false }) {
  return (
    <article className={`post-card ${featured ? 'post-card-featured' : ''}`}>
      {post.featured_image && (
        <Link to={`/blog/${post.slug}`} className="post-card-image">
          <img src={post.featured_image.url} alt={post.featured_image.alt_text || post.title} loading="lazy" />
        </Link>
      )}

      <div className="post-card-body">
        {post.category && (
          <Link to={`/category/${post.category.slug}`}>
            <Badge color={post.category.color}>{post.category.name}</Badge>
          </Link>
        )}

        <h2 className="post-card-title">
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>

        {post.excerpt && (
          <p className="post-card-excerpt">{post.excerpt}</p>
        )}

        <div className="post-card-meta">
          {post.author && (
            <span className="post-author">
              <div className="author-avatar">
                {post.author.avatar
                  ? <img src={post.author.avatar} alt={post.author.name} />
                  : <span>{post.author.name[0]}</span>
                }
              </div>
              {post.author.name}
            </span>
          )}
          <span className="post-date">
            <Clock size={13} /> {formatDate(post.published_at)}
          </span>
          {post.comment_count != null && (
            <span><MessageSquare size={13} /> {post.comment_count}</span>
          )}
          <span><Eye size={13} /> {post.view_count?.toLocaleString()}</span>
        </div>
      </div>
    </article>
  );
}
