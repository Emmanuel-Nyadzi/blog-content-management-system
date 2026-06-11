import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import BlogLayout from '@/components/layout/BlogLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import Spinner from '@/components/ui/Spinner';

// Blog pages
const Home         = lazy(() => import('@/pages/blog/Home'));
const PostList     = lazy(() => import('@/pages/blog/PostList'));
const PostDetail   = lazy(() => import('@/pages/blog/PostDetail'));
const CategoryPage = lazy(() => import('@/pages/blog/CategoryPage'));

// Auth pages
const Login    = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));

// Admin pages
const Dashboard       = lazy(() => import('@/pages/admin/Dashboard'));
const PostsIndex      = lazy(() => import('@/pages/admin/posts/PostsIndex'));
const PostForm        = lazy(() => import('@/pages/admin/posts/PostForm'));
const CategoriesIndex = lazy(() => import('@/pages/admin/categories/CategoriesIndex'));
const CommentsIndex   = lazy(() => import('@/pages/admin/comments/CommentsIndex'));
const MediaIndex      = lazy(() => import('@/pages/admin/media/MediaIndex'));
const UsersIndex      = lazy(() => import('@/pages/admin/users/UsersIndex'));

function RequireAuth({ children, requireEditor = false, requireAdmin = false }) {
  const { isAuthenticated, isEditor, isAdmin, loading } = useAuth();

  if (loading) return <Spinner fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/admin" replace />;
  if (requireEditor && !isEditor) return <Navigate to="/" replace />;

  return children;
}

function GuestOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner fullPage />;
  if (isAuthenticated) return <Navigate to="/admin" replace />;
  return children;
}

export default function App() {
  return (
    <Suspense fallback={<Spinner fullPage />}>
      <Routes>
        {/* ── Public Blog ────────────────────────────────── */}
        <Route element={<BlogLayout />}>
          <Route index element={<Home />} />
          <Route path="blog" element={<PostList />} />
          <Route path="blog/:slug" element={<PostDetail />} />
          <Route path="category/:slug" element={<CategoryPage />} />
        </Route>

        {/* ── Auth ───────────────────────────────────────── */}
        <Route path="login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="register" element={<GuestOnly><Register /></GuestOnly>} />

        {/* ── Admin ──────────────────────────────────────── */}
        <Route
          path="admin"
          element={
            <RequireAuth requireEditor>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="posts" element={<PostsIndex />} />
          <Route path="posts/new" element={<PostForm />} />
          <Route path="posts/:id/edit" element={<PostForm />} />
          <Route path="categories" element={<CategoriesIndex />} />
          <Route path="comments" element={<CommentsIndex />} />
          <Route path="media" element={<MediaIndex />} />
          <Route
            path="users"
            element={
              <RequireAuth requireAdmin>
                <UsersIndex />
              </RequireAuth>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
