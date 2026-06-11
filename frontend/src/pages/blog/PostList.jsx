import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { postService } from '@/services/postService';
import PostCard from '@/components/blog/PostCard';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';

export default function PostList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const page     = parseInt(searchParams.get('page') || '1', 10);
  const category = searchParams.get('category') || '';
  const tag      = searchParams.get('tag') || '';
  const q        = searchParams.get('search') || '';

  const fetchPosts = useCallback(() => {
    setLoading(true);
    postService.list({ page, category, tag, search: q, per_page: 9 })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [page, category, tag, q]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams((prev) => { prev.set('search', search); prev.set('page', '1'); return prev; });
  };

  const handlePageChange = (p) => {
    setSearchParams((prev) => { prev.set('page', String(p)); return prev; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="post-list-page">
      <div className="container">
        <div className="page-header">
          <h1>All Articles</h1>
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search articles…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit"><Search size={18} /></button>
          </form>
        </div>

        {(category || tag || q) && (
          <div className="active-filters">
            {category && <span>Category: <strong>{category}</strong></span>}
            {tag && <span>Tag: <strong>{tag}</strong></span>}
            {q && <span>Search: <strong>"{q}"</strong></span>}
            <button
              className="btn btn-ghost btn-xs"
              onClick={() => setSearchParams({})}
            >
              Clear filters
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-container"><Spinner /></div>
        ) : result?.data?.length === 0 ? (
          <div className="empty-state">
            <p>No articles found.</p>
          </div>
        ) : (
          <>
            <div className="posts-grid">
              {result.data.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
            <Pagination meta={result.meta} onPageChange={handlePageChange} />
          </>
        )}
      </div>
    </div>
  );
}
