# Blog & CMS Platform

A production-ready Blog + CMS built with **Laravel 11** (API) + **React + Vite** (SPA).

---

## Architecture

```
BLOG & CMS/
├── backend/          Laravel 11 REST API
└── frontend/         React + Vite SPA
```

---

## Stack

| Layer      | Technology            |
|------------|-----------------------|
| Frontend   | React 18, Vite, React Router v6 |
| Styling    | Pure CSS (custom design system) |
| Backend    | Laravel 11, PHP 8.2+  |
| Auth       | Laravel Sanctum (Bearer tokens) |
| Database   | MySQL 8+ / MariaDB 10.6+ |
| State      | React Context + custom hooks |
| HTTP       | Axios (typed service layer) |

---

## Features

- **Public Blog** — homepage, post list, post detail, category pages, full-text search
- **Authentication** — login, register, JWT-free Bearer token (Sanctum)
- **Role-Based Access** — Admin, Editor, User roles with permissions
- **Post Management** — CRUD, drafts, scheduling, featured posts, tags
- **Category Management** — hierarchical categories with custom colours
- **Comment System** — threaded replies, guest comments, moderation queue
- **Media Library** — drag-and-drop upload, image dimensions, copy URL
- **SEO** — per-post meta title, description, keywords, OG image
- **Admin Dashboard** — stats, recent activity, responsive sidebar

---

## Quick Start

### 1. Database

```sql
CREATE DATABASE blog_cms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (Laravel)

```bash
cd backend

# Install PHP dependencies
composer install

# Copy and configure environment
cp .env.example .env
# Edit .env: set DB_DATABASE, DB_USERNAME, DB_PASSWORD, APP_URL

# Generate app key
php artisan key:generate

# Run migrations + seed (creates admin user, roles, categories)
php artisan migrate --seed

# Create storage symlink (for uploaded files)
php artisan storage:link

# Start development server
php artisan serve --port=8000
```

**Default admin credentials (from seeder):**
- Email: `admin@blogcms.com`
- Password: `Admin@1234`

### 3. Frontend (React)

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# VITE_API_BASE_URL=http://localhost:8000/api/v1

# Start development server
npm run dev
# Opens at http://localhost:5173
```

---

## API Reference

### Auth
| Method | Endpoint               | Access  | Description         |
|--------|------------------------|---------|---------------------|
| POST   | /api/v1/auth/register  | Public  | Create account      |
| POST   | /api/v1/auth/login     | Public  | Get bearer token    |
| GET    | /api/v1/auth/me        | Auth    | Current user info   |
| POST   | /api/v1/auth/logout    | Auth    | Revoke token        |

### Public Blog
| Method | Endpoint                          | Description             |
|--------|-----------------------------------|-------------------------|
| GET    | /api/v1/posts                     | List published posts    |
| GET    | /api/v1/posts/{slug}              | Single post             |
| GET    | /api/v1/posts/{slug}/comments     | Approved comments       |
| POST   | /api/v1/comments                  | Submit comment          |
| GET    | /api/v1/categories                | All categories          |
| GET    | /api/v1/categories/{slug}         | Single category         |

### Admin (Editor+)
| Method | Endpoint                          | Description             |
|--------|-----------------------------------|-------------------------|
| GET    | /api/v1/admin/dashboard           | Stats & recent activity |
| GET    | /api/v1/admin/posts               | All posts (any status)  |
| POST   | /api/v1/admin/posts               | Create post             |
| PUT    | /api/v1/admin/posts/{id}          | Update post             |
| DELETE | /api/v1/admin/posts/{id}          | Delete post             |
| GET    | /api/v1/admin/media               | Media library           |
| POST   | /api/v1/admin/media               | Upload file             |
| GET    | /api/v1/admin/comments            | All comments            |
| PATCH  | /api/v1/admin/comments/{id}/status| Moderate comment        |

### Admin Only
| Method | Endpoint                          | Description             |
|--------|-----------------------------------|-------------------------|
| POST   | /api/v1/admin/categories          | Create category         |
| PUT    | /api/v1/admin/categories/{id}     | Update category         |
| GET    | /api/v1/admin/users               | List users              |
| PATCH  | /api/v1/admin/users/{id}          | Update user / role      |

---

## Database Schema (Summary)

```
roles          id, name, display_name, description
permissions    id, name, display_name, group
role_permission role_id, permission_id

users          uuid id, name, email, username, password, avatar, bio,
               is_active, role_id, deleted_at

categories     id, name, slug, description, color, parent_id, sort_order

media          id, user_id(uuid), disk, path, filename, original_filename,
               mime_type, size, width, height, alt_text, caption

tags           id, name, slug

posts          id, author_id(uuid), category_id, featured_image_id,
               title, slug, excerpt, content, status, published_at,
               is_featured, allow_comments, view_count,
               meta_title, meta_description, meta_keywords, og_image,
               deleted_at

post_tag       post_id, tag_id

comments       id, post_id, user_id(uuid), parent_id, guest_name,
               guest_email, content, status, ip_address, deleted_at
```

---

## Security

- Passwords hashed with bcrypt (cost 12 via Laravel default)
- All inputs validated via FormRequest before reaching controllers
- Role-based middleware: `auth:sanctum` → `active` → `editor` / `admin`
- File uploads: MIME type + size validated, stored outside public root
- SQL injection: Eloquent ORM with parameterised queries only
- CORS: strict origin allowlist via `CORS_ALLOWED_ORIGINS` env var
- Soft deletes on users, posts, comments (data recovery possible)

---

## Project Structure

### Backend
```
app/
  Http/
    Controllers/Api/V1/   — One controller per resource
    Middleware/           — EnsureUserIsAdmin/Editor/Active
    Requests/             — FormRequest validation per action
    Resources/            — API response transformers
  Models/                 — Eloquent models with relationships
  Services/               — Business logic (AuthService, PostService, etc.)
  Policies/               — Resource-level authorization
  Providers/              — AppServiceProvider
config/                   — app.php, cors.php
database/
  migrations/             — All schema migrations (ordered)
  seeders/                — DatabaseSeeder (roles, permissions, admin user)
routes/
  api.php                 — Versioned API routes (/api/v1/*)
```

### Frontend
```
src/
  App.jsx                 — Router, lazy loading, route guards
  main.jsx                — Entry point, providers
  context/
    AuthContext.jsx        — Global auth state
  services/               — API service layer (one file per resource)
  hooks/
    useQuery.js            — Generic async hook
  utils/
    helpers.js             — formatDate, getErrorMessage, truncate
  components/
    layout/               — BlogLayout, AdminLayout, Header, Sidebar
    blog/                 — PostCard, CommentSection
    ui/                   — Spinner, Pagination, Modal, Badge, ConfirmDialog
  pages/
    auth/                 — Login, Register
    blog/                 — Home, PostList, PostDetail, CategoryPage
    admin/
      Dashboard.jsx
      posts/              — PostsIndex, PostForm
      categories/         — CategoriesIndex
      comments/           — CommentsIndex
      media/              — MediaIndex
      users/              — UsersIndex
  styles/
    global.css            — Complete design system
```

---

## Production Deployment

### Backend
```bash
composer install --no-dev --optimize-autoloader
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force
```

### Frontend
```bash
npm run build
# Serve dist/ with nginx / apache / CDN
```

### Nginx config (Laravel API)
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    root /var/www/backend/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }
}
```

---

## Extending the Project

- **Rich text editor**: Replace the `<textarea>` in `PostForm.jsx` with TipTap or Quill
- **Email notifications**: Use Laravel Queues + Mailables for comment notifications
- **Caching**: Add Redis and `Cache::remember()` in PostService for hot queries
- **Search**: Replace fullText with Meilisearch via Laravel Scout
- **Image processing**: Add thumbnail generation using `intervention/image` in `MediaService`
- **Scheduled posts**: Add `php artisan schedule:run` in cron for auto-publishing
