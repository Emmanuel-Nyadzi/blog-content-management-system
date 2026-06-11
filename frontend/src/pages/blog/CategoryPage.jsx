import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { categoryService } from '@/services/categoryService';
import { postService } from '@/services/postService';
import PostCard from '@/components/blog/PostCard';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';

export default function CategoryPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [category, setCategory] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      categoryService.get(slug),
      postService.list({ category: slug, page, per_page: 9 }),
    ]).then(([cat, posts]) => {
      setCategory(cat);
      setResult(posts);
    }).finally(() => setLoading(false));
  }, [slug, page]);

  if (loading) return <Spinner fullPage />;

  return (
    <div className="category-page">
      <div className="container">
        {category && (
          <div className="page-header">
            <Badge color={category.color} variant="solid">{category.name}</Badge>
            <h1>{category.name}</h1>
            {category.description && <p className="category-description">{category.description}</p>}
            <span className="post-count">{result?.meta?.total || 0} articles</span>
          </div>
        )}

        {result?.data?.length === 0 ? (
          <div className="empty-state"><p>No articles in this category yet.</p></div>
        ) : (
          <>
            <div className="posts-grid">
              {result?.data?.map((post) => <PostCard key={post.id} post={post} />)}
            </div>
            <Pagination
              meta={result?.meta}
              onPageChange={(p) => setSearchParams({ page: String(p) })}
            />
          </>
        )}
      </div>
    </div>
  );
}
