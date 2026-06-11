import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Users, MessageSquare, Eye, TrendingUp, Clock } from 'lucide-react';
import { userService } from '@/services/userService';
import { formatDate } from '@/utils/helpers';
import Spinner from '@/components/ui/Spinner';

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="stat-card" style={{ '--accent': color }}>
      <div className="stat-icon"><Icon size={22} /></div>
      <div className="stat-info">
        <span className="stat-value">{value?.toLocaleString()}</span>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userService.dashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage />;

  const { stats, recent_posts, recent_comments } = data;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Posts"       value={stats.posts}            icon={FileText}     color="#3B82F6" />
        <StatCard label="Published"         value={stats.published_posts}  icon={TrendingUp}   color="#10B981" />
        <StatCard label="Total Views"       value={stats.total_views}      icon={Eye}          color="#8B5CF6" />
        <StatCard label="Users"             value={stats.users}            icon={Users}        color="#F59E0B" />
        <StatCard label="Comments"          value={stats.comments}         icon={MessageSquare} color="#6366F1" />
        <StatCard label="Pending Comments"  value={stats.pending_comments} icon={Clock}        color="#EF4444" />
      </div>

      <div className="dashboard-cols">
        {/* Recent Posts */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Posts</h2>
            <Link to="/admin/posts" className="see-all">View all</Link>
          </div>
          <div className="dashboard-list">
            {recent_posts.map((post) => (
              <div key={post.id} className="dashboard-list-item">
                <div className="item-info">
                  <Link to={`/admin/posts/${post.id}/edit`} className="item-title">{post.title}</Link>
                  <span className="item-meta">{formatDate(post.created_at)}</span>
                </div>
                <span className={`status-badge status-${post.status}`}>{post.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Comments */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Pending Comments</h2>
            <Link to="/admin/comments?status=pending" className="see-all">View all</Link>
          </div>
          <div className="dashboard-list">
            {recent_comments.length === 0
              ? <p className="empty-note">No pending comments.</p>
              : recent_comments.map((comment) => (
                <div key={comment.id} className="dashboard-list-item">
                  <div className="item-info">
                    <span className="item-title">{comment.content.slice(0, 60)}…</span>
                    <span className="item-meta">{formatDate(comment.created_at)}</span>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}
