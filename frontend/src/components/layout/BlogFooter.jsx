import { Link } from 'react-router-dom';

export default function BlogFooter() {
  return (
    <footer className="blog-footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo-icon">✦</span>
            <span className="footer-name">Blog CMS</span>
            <p>A modern, secure, and scalable content platform.</p>
          </div>
          <div className="footer-links">
            <h4>Navigation</h4>
            <Link to="/">Home</Link>
            <Link to="/blog">Articles</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Sign up</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Blog CMS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
