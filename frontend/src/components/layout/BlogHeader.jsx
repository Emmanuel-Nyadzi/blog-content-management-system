import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, PenSquare, LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function BlogHeader() {
  const { isAuthenticated, isEditor, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out.');
    navigate('/');
  };

  return (
    <header className="blog-header">
      <div className="container">
        <Link to="/" className="blog-logo">
          <span className="logo-icon">✦</span>
          <span>Blog CMS</span>
        </Link>

        <nav className={`blog-nav ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/blog" onClick={() => setMenuOpen(false)}>Articles</NavLink>
          {isEditor && (
            <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
          )}
        </nav>

        <div className="header-actions">
          {isAuthenticated ? (
            <div className="user-menu">
              <span className="user-name">{user?.name}</span>
              {isEditor && (
                <Link to="/admin/posts/new" className="btn btn-primary btn-sm">
                  <PenSquare size={14} /> Write
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </div>
          )}

          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
