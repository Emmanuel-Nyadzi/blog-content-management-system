import { Outlet } from 'react-router-dom';
import BlogHeader from './BlogHeader';
import BlogFooter from './BlogFooter';

export default function BlogLayout() {
  return (
    <div className="blog-layout">
      <BlogHeader />
      <main className="blog-main">
        <Outlet />
      </main>
      <BlogFooter />
    </div>
  );
}
