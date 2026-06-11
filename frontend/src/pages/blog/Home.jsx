import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { postService } from '@/services/postService';
import { categoryService } from '@/services/categoryService';
import PostCard from '@/components/blog/PostCard';
import Spinner from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      postService.list({ per_page: 1, is_featured: true }),
      postService.list({ per_page: 6 }),
      categoryService.list(),
    ]).then(([feat, rec, cats]) => {
      setFeatured(feat.data || []);
      setRecent(rec.data || []);
      setCategories(cats || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage />;

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-eyebrow">Welcome to Blog CMS</span>
            <h1 className="hero-title">Ideas Worth<br /><em>Reading</em></h1>
            <p className="hero-subtitle">
              Discover articles on technology, design, business, and more — written by passionate authors.
            </p>
            <div className="hero-actions">
              <Link to="/blog" className="btn btn-primary">Browse Articles <ArrowRight size={16} /></Link>
              <Link to="/register" className="btn btn-ghost">Start Writing</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="home-categories">
          <div className="container">
            <h2 className="section-title">Browse by Topic</h2>
            <div className="categories-grid">
              {categories.map((cat) => (
                <Link key={cat.id} to={`/category/${cat.slug}`} className="category-card">
                  <span className="category-dot" style={{ backgroundColor: cat.color }} />
                  <span className="category-name">{cat.name}</span>
                  <span className="category-count">{cat.post_count} posts</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="home-featured">
          <div className="container">
            <h2 className="section-title">Featured</h2>
            <PostCard post={featured[0]} featured />
          </div>
        </section>
      )}

      {/* Recent posts */}
      <section className="home-recent">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Latest Articles</h2>
            <Link to="/blog" className="see-all">See all <ArrowRight size={14} /></Link>
          </div>
          <div className="posts-grid">
            {recent.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
