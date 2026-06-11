import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FileText, FolderOpen, MessageSquare,
  Image, Users, ChevronLeft, ChevronRight, Globe,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/posts', label: 'Posts', icon: FileText },
  { to: '/admin/categories', label: 'Categories', icon: FolderOpen, adminOnly: false },
  { to: '/admin/comments', label: 'Comments', icon: MessageSquare },
  { to: '/admin/media', label: 'Media', icon: Image },
  { to: '/admin/users', label: 'Users', icon: Users, adminOnly: true },
];

export default function AdminSidebar({ open, onToggle }) {
  const { isAdmin } = useAuth();

  return (
    <aside className={`admin-sidebar ${open ? 'open' : 'collapsed'}`}>
      <div className="sidebar-header">
        {open && (
          <NavLink to="/" className="sidebar-logo">
            <span className="logo-icon">✦</span>
            <span>Blog CMS</span>
          </NavLink>
        )}
        <button className="sidebar-toggle" onClick={onToggle} title="Toggle sidebar">
          {open ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ to, label, icon: Icon, end, adminOnly }) => {
          if (adminOnly && !isAdmin) return null;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              title={!open ? label : undefined}
            >
              <Icon size={18} />
              {open && <span>{label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/" className="sidebar-item" title={!open ? 'View Blog' : undefined}>
          <Globe size={18} />
          {open && <span>View Blog</span>}
        </NavLink>
      </div>
    </aside>
  );
}
