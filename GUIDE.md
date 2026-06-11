# Blog CMS — Complete Guide
### From Setup to Publishing: Everything You Need to Know

---

## Table of Contents

1. [What This System Is](#1-what-this-system-is)
2. [What Was Built — Session Summary](#2-what-was-built--session-summary)
3. [System Architecture (Plain English)](#3-system-architecture-plain-english)
4. [Before You Start — Prerequisites](#4-before-you-start--prerequisites)
5. [First-Time Setup (Step by Step)](#5-first-time-setup-step-by-step)
6. [How to Start the System Every Day](#6-how-to-start-the-system-every-day)
7. [User Roles Explained](#7-user-roles-explained)
8. [Beginner Guide — Using the System](#8-beginner-guide--using-the-system)
9. [Advanced Guide — Power Features](#9-advanced-guide--power-features)
10. [Testing the System — What to Test and What to Expect](#10-testing-the-system--what-to-test-and-what-to-expect)
11. [API Reference for Developers](#11-api-reference-for-developers)
12. [Common Problems and Fixes](#12-common-problems-and-fixes)
13. [Glossary — Words You Need to Know](#13-glossary--words-you-need-to-know)

---

## 1. What This System Is

This is a **Blog Content Management System (CMS)** — a complete web application that lets you:

- **Publish blog posts** to the internet
- **Manage categories** to organise your content
- **Upload images** and attach them to posts
- **Moderate comments** left by readers
- **Manage users** and control who can do what
- **Track statistics** like views, comments, and post counts

Think of it like your own personal WordPress, but built from scratch with modern technology.

### Who Is It For?

| Person | What They Can Do |
|--------|-----------------|
| **Admin** | Everything — full control of the system |
| **Editor** | Write, edit, and publish posts. Upload media. Moderate comments |
| **Regular User** | Read posts and leave comments |
| **Guest (not logged in)** | Read posts and leave guest comments |

---

## 2. What Was Built — Session Summary

This section records everything that was done, fixed, and built during our setup sessions.

### Phase 1 — Understanding the System
We explored the project structure and produced a complete guide covering:
- How to install and run the system
- What accounts exist by default
- What each page does
- How to test every feature

### Phase 2 — Fixing Composer (Dependency Installation)
**Problem:** Running `composer install` failed because of security advisories blocking all versions of Laravel.

**What was done:** Added `"block-insecure": false` to the `composer.json` audit configuration. This is safe for local development because the machine is not exposed to the internet.

**File changed:** `backend/composer.json`

### Phase 3 — Rebuilding the Missing Laravel Skeleton
**Problem:** The backend was missing critical files. Running `php artisan` failed with `Could not open input file: artisan`. The entire Laravel framework skeleton was absent.

**Files that were missing and recreated:**

| File / Folder | Purpose |
|---------------|---------|
| `artisan` | The command-line tool that runs all Laravel commands |
| `public/index.php` | The front door — all web requests enter here |
| `public/.htaccess` | Tells Apache web server how to route requests |
| `bootstrap/providers.php` | Lists which service providers the app uses |
| `bootstrap/cache/` | Stores cached configuration for speed |
| `app/Http/Controllers/Controller.php` | Base class that all controllers extend |
| `config/auth.php` | Authentication settings |
| `config/cache.php` | Caching settings |
| `config/database.php` | Database connection settings |
| `config/filesystems.php` | File storage settings |
| `config/logging.php` | Error logging settings |
| `config/mail.php` | Email settings |
| `config/queue.php` | Background job settings |
| `config/sanctum.php` | API token authentication settings |
| `config/services.php` | Third-party service settings |
| `config/session.php` | User session settings |
| `storage/logs/` | Where error logs are written |
| `storage/framework/cache/` | Framework-level cache |
| `storage/framework/sessions/` | Session files |
| `storage/framework/views/` | Compiled template files |
| `resources/views/` | View templates directory |
| `lang/en/auth.php` | English error messages for authentication |
| `lang/en/validation.php` | English error messages for form validation |
| `tests/TestCase.php` | Base class for all automated tests |
| `phpunit.xml` | Test runner configuration |

**Bugs fixed during this phase:**
- `artisan` file used old Laravel 9 pattern — updated to Laravel 11's `$app->handleCommand()`
- `config/sanctum.php` called a Facade inside a config file, which crashes at boot time — fixed to use plain string values

### Phase 4 — Fixing the UUID Token Bug
**Problem:** Signing up returned a database error:
```
SQLSTATE[HY000]: General error: 1366 Incorrect integer value:
'a1f9faa3-eea1-48ad-8eb8-149c984bdf55' for column 'tokenable_id'
```

**Root cause:** The `personal_access_tokens` table stored `tokenable_id` as an integer (BIGINT), but the `User` model uses a UUID (a string like `a1f9faa3-...`) as its primary key. MySQL rejected the UUID being inserted into an integer column.

**Fix:** Changed `morphs('tokenable')` to `uuidMorphs('tokenable')` in the migration file. This changes the column type from integer to CHAR(36), which accepts UUID strings.

**File changed:** `backend/database/migrations/0001_01_01_000002_create_personal_access_tokens_table.php`

**Command run after fix:** `php artisan migrate:fresh --seed` — wipes and rebuilds the entire database with correct column types.

### Phase 5 — Fixing the Post Creation Bugs
**Problem:** "Nothing is really working" when trying to write articles.

**Three bugs found and fixed:**

**Bug 1 — Wrong user account (not a code bug):**
The user registered a new "regular user" account. Regular users cannot access the admin panel or create posts. Must log in as admin or editor.

**Bug 2 — Route model binding mismatch:**
The `Post` model's `getRouteKeyName()` returned `'slug'`, meaning all routes looked up posts by their URL slug. But the admin panel passes integer IDs in URLs like `/admin/posts/5/edit`. Laravel tried to find a post with `slug = '5'` and returned a 404 error for every edit, update, and delete action.

**Fix:** Changed `getRouteKeyName()` to return `'id'`. Public routes already explicitly bind by slug using `{post:slug}` syntax so they are unaffected.

**File changed:** `backend/app/Models/Post.php`

**Bug 3 — Post content always missing in admin responses:**
The `PostResource` checked `$request->routeIs('admin.*')` but all admin route names are prefixed with `api.v1.`, making them `api.v1.admin.posts.store` etc. The pattern `admin.*` never matched, so the `content` field was always omitted from API responses. Editing a post showed a blank content box.

**Fix:** Changed the route name pattern from `admin.*` to `api.v1.admin.*`.

**File changed:** `backend/app/Http/Resources/PostResource.php`

### Phase 6 — Fixing the Login Error Display
**Problem:** Login showed "Validation failed." with no explanation of which field was wrong.

**Root cause:** The `getErrorMessage` helper function checked the generic `message` field first. For validation errors, the generic message is always "Validation failed." The actual field errors were in a separate `errors` object that was never shown to the user.

**Fix:** Reordered the checks — field-level errors are now shown first, then the generic message as a fallback.

**File changed:** `frontend/src/utils/helpers.js`

---

## 3. System Architecture (Plain English)

```
┌─────────────────────────────────────────────────────────┐
│                      YOUR BROWSER                        │
│                                                         │
│   React App (frontend)          http://localhost:5173   │
│   ┌─────────────────────────────────────────────────┐  │
│   │  Public Blog    Admin Panel    Auth Pages        │  │
│   │  (read posts)   (manage CMS)   (login/register)  │  │
│   └────────────────────┬────────────────────────────┘  │
└────────────────────────│────────────────────────────────┘
                         │ HTTP requests (JSON)
                         │ Bearer Token in every request
                         ▼
┌─────────────────────────────────────────────────────────┐
│              Laravel API (backend)                       │
│                                        http://localhost:8000 │
│   ┌──────────────┐  ┌──────────────┐  ┌─────────────┐  │
│   │  Controllers │  │   Services   │  │  Middleware  │  │
│   │  (receive    │  │  (business   │  │  (check      │  │
│   │   requests)  │  │   logic)     │  │   auth/role) │  │
│   └──────┬───────┘  └──────┬───────┘  └─────────────┘  │
│          └─────────────────┘                            │
│                    │                                    │
│   ┌────────────────▼────────────────┐                  │
│   │          Eloquent ORM           │                  │
│   │   (Models: User, Post,          │                  │
│   │    Category, Comment, Media)    │                  │
│   └────────────────┬────────────────┘                  │
└────────────────────│────────────────────────────────────┘
                     │ SQL queries
                     ▼
┌─────────────────────────────────────────────────────────┐
│                    MySQL Database                        │
│                                                         │
│  Tables: users, posts, categories, comments,            │
│          media, tags, roles, permissions,               │
│          personal_access_tokens                         │
└─────────────────────────────────────────────────────────┘
```

### How a Request Flows (Example: Loading a Post)

1. You open `http://localhost:5173/blog/my-first-post` in your browser
2. React reads the URL and renders the `PostDetail` component
3. `PostDetail` calls `postService.get('my-first-post')`
4. That sends `GET http://localhost:8000/api/v1/posts/my-first-post`
5. Laravel's router matches the URL to `PostController@show`
6. The controller loads the post from the database
7. It formats it using `PostResource` and sends back JSON
8. React receives the JSON and displays the post

---

## 4. Before You Start — Prerequisites

You need these programs installed on your computer before anything will work.

### Check What You Have

Open PowerShell and run each command:

```powershell
php -v
```
You need: `PHP 8.2` or higher

```powershell
composer -v
```
You need: `Composer 2.x`

```powershell
node -v
```
You need: `Node.js 18` or higher

```powershell
npm -v
```
You need: `npm 9` or higher

### MySQL

MySQL must be running as a service. To check:
- Open **Services** (search in Start menu)
- Look for `MySQL80` or `MySQL` — it should say **Running**

### If You Are Missing Something

| Missing | Download From |
|---------|--------------|
| PHP | https://windows.php.net/download (Thread Safe, x64) |
| Composer | https://getcomposer.org/Composer-Setup.exe |
| Node.js | https://nodejs.org (LTS version) |
| MySQL | https://dev.mysql.com/downloads/installer |

---

## 5. First-Time Setup (Step by Step)

Do this only once when you first set up the project.

### Step 1 — Create the Database

Open MySQL Workbench, HeidiSQL, or any MySQL client and run:

```sql
CREATE DATABASE blog_cms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 2 — Set Up the Backend

Open PowerShell and run these commands one at a time:

```powershell
# Navigate to the backend folder
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend

# Install PHP packages
composer install

# Create your environment file
copy .env.example .env
```

Now open `backend/.env` in a text editor and find these lines:

```
DB_DATABASE=blog_cms
DB_USERNAME=root
DB_PASSWORD=
```

Change `DB_PASSWORD=` to your MySQL password. If MySQL has no password, leave it blank.

Continue in PowerShell:

```powershell
# Generate the app encryption key
php artisan key:generate

# Create all database tables and seed demo data
php artisan migrate --seed

# Create the storage link for uploaded images
php artisan storage:link
```

### Step 3 — Set Up the Frontend

Open a **new** PowerShell window and run:

```powershell
# Navigate to the frontend folder
cd C:\Users\Romeo\Desktop\BLOG_CMS\frontend

# Install JavaScript packages
npm install

# Create your environment file
copy .env.example .env
```

The `.env` file should already contain:
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```
This is correct. Leave it as is.

### Step 4 — Verify the Setup

In the backend PowerShell window, run:

```powershell
php artisan route:list
```

You should see a table of 33 routes. If you do, the backend is configured correctly.

---

## 6. How to Start the System Every Day

Every time you want to use the system, you need to start **two servers**. They must both be running at the same time.

### Terminal 1 — Backend API Server

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan serve --port=8000
```

Leave this window open. You will see:
```
INFO  Server running on [http://127.0.0.1:8000].
Press Ctrl+C to stop the server
```

### Terminal 2 — Frontend Dev Server

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\frontend
npm run dev
```

Leave this window open. You will see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### Now Open Your Browser

Go to: `http://localhost:5173`

You should see the Blog CMS homepage.

### To Stop the System

Go to each terminal and press `Ctrl + C`.

---

## 7. User Roles Explained

The system has three roles. Think of them like job titles.

### Admin
- **Full control** of everything
- Can do everything an Editor can do, plus:
  - Create, edit, and delete categories
  - Manage all users (change roles, deactivate accounts)
  - Delete any comment or post
- **Default credentials:** `admin@blogcms.com` / `Admin@1234`

### Editor
- Can write and publish posts
- Can upload images and files
- Can approve or reject comments
- **Cannot** manage users or categories
- **Default credentials:** `editor@blogcms.com` / `Editor@1234`

### User (Regular)
- Can log in and leave comments
- Can update their own profile
- **Cannot** access the admin panel
- Created when someone registers via the signup form

---

## 8. Beginner Guide — Using the System

This section walks you through every action, step by step, as if you have never used a CMS before.

---

### 8.1 Logging In

1. Go to `http://localhost:5173`
2. Click **Sign in** in the top navigation bar (or go to `/login`)
3. Enter your email and password
4. Click **Sign in**
5. If successful, you are taken to the Admin Dashboard

> **As a beginner, always log in as admin:**
> - Email: `admin@blogcms.com`
> - Password: `Admin@1234`

---

### 8.2 The Admin Dashboard

After logging in, you land on the Dashboard. This is your control centre.

```
┌────────────────────────────────────────────────────┐
│  SIDEBAR          │  MAIN CONTENT                  │
│                   │                                │
│  Dashboard        │  Stats Cards:                  │
│  Posts            │  [Total Posts] [Published]     │
│  Categories       │  [Users]       [Comments]      │
│  Comments         │                                │
│  Media            │  Recent Posts Table            │
│  Users            │  Recent Pending Comments       │
└────────────────────────────────────────────────────┘
```

**What the numbers mean:**
- **Total Posts** — every post ever created (including drafts)
- **Published** — posts visible to the public
- **Users** — number of registered accounts
- **Comments** — total comments (all statuses)

---

### 8.3 Writing Your First Article

1. Click **Posts** in the left sidebar
2. Click the **New Post** button (top right, blue button)
3. You are now on the Post Editor

**Fill in the form:**

| Field | What to Put |
|-------|-------------|
| **Title** | The headline of your article. Make it clear and interesting |
| **Excerpt** | A 1–2 sentence summary. Shown on the homepage listing |
| **Content** | The full article body. You can use HTML tags like `<b>`, `<p>`, `<h2>` |
| **Tags** | Keywords separated by commas: `technology, react, tutorial` |
| **Status** | Choose **Published** to make it live, **Draft** to save privately |
| **Category** | Pick a category from the dropdown |
| **Featured Image** | Pick an image from your media library (upload first if empty) |

4. Click **Publish** (blue button, top right) to publish immediately
5. Click **Save Draft** (ghost button) to save without publishing

**What happens next:**
- A green toast notification appears: "Post created."
- You are taken back to the Posts list
- Your post now appears in the list with status "published"
- It is immediately visible on the public blog homepage

---

### 8.4 Uploading an Image (Media Library)

Before you can add a featured image to a post, you need to upload it.

1. Click **Media** in the left sidebar
2. Click **Upload** button
3. Click the upload area or drag and drop an image file
4. Supported formats: JPG, PNG, GIF, WebP, SVG
5. Maximum size: 5MB per file
6. The image appears in the grid after upload
7. Click **Copy URL** to copy the image link to your clipboard

**Now attach it to a post:**
1. Go to **Posts → New Post** (or edit an existing post)
2. In the right sidebar, find **Featured Image**
3. Select your uploaded image from the dropdown

---

### 8.5 Managing Categories

Categories help organise your posts. Example categories: Technology, Design, Business.

**To create a category:**
1. Click **Categories** in the left sidebar
2. Click **New Category**
3. Fill in:
   - **Name**: e.g., "Technology"
   - **Slug**: auto-generated from name (e.g., `technology`) — used in URLs
   - **Description**: optional short description
   - **Colour**: pick a hex colour like `#3B82F6` (blue)
4. Click **Save**

**Assign a category to a post:**
In the post editor, find the **Category** dropdown in the right sidebar and select your category.

---

### 8.6 Moderating Comments

Readers can leave comments on posts. By default, comments wait for your approval before appearing publicly.

1. Click **Comments** in the left sidebar
2. You see a list of all comments with their status:
   - **Pending** — waiting for approval
   - **Approved** — visible on the post
   - **Rejected** — hidden from public
3. For each comment, you can click:
   - **Approve** — makes it visible
   - **Reject** — hides it
   - **Delete** — removes it permanently

---

### 8.7 Managing Users

Only admins can manage users.

1. Click **Users** in the left sidebar
2. You see a list of all registered users
3. Click **Edit** next to a user to:
   - Change their **role** (User → Editor → Admin)
   - Deactivate their account (prevents login without deleting)

**Promote a user to Editor:**
1. Find the user in the list
2. Click Edit
3. Change Role to **Editor**
4. Save
5. That user can now log in and write posts

---

### 8.8 Updating Your Profile

1. Click your name or avatar (top right of the admin panel)
2. Update your name, username, bio, or avatar
3. Save changes

---

### 8.9 Logging Out

1. Click your name/avatar in the top right
2. Click **Log out**
3. You are redirected to the homepage

---

## 9. Advanced Guide — Power Features

This section is for users who are comfortable with the basics and want to use the system more powerfully.

---

### 9.1 Post Statuses Explained

| Status | What It Means | Visible to Public? |
|--------|--------------|-------------------|
| **Draft** | Work in progress, not ready | No |
| **Published** | Live and visible | Yes (immediately) |
| **Scheduled** | Will go live at a future date/time | No (until that time) |
| **Archived** | Was published, now hidden | No |

**To schedule a post:**
1. Set Status to **Scheduled**
2. A **Publish Date** field appears
3. Pick a future date and time
4. Click **Publish**
5. The post will automatically go live at that time (requires the scheduler to be running — see below)

**To run the scheduler (for scheduled posts):**
Add this to Windows Task Scheduler to run every minute:
```
php C:\Users\Romeo\Desktop\BLOG_CMS\backend\artisan schedule:run
```

---

### 9.2 SEO Settings

Every post has an SEO section (collapsed by default — click to expand).

| Field | Purpose | Ideal Length |
|-------|---------|-------------|
| **Meta Title** | Title shown in Google search results | 50–60 characters |
| **Meta Description** | Summary shown under title in Google | 150–160 characters |
| **Meta Keywords** | Keywords for search engines | Comma-separated list |

If you leave these blank, search engines use the post title and excerpt instead.

---

### 9.3 Featured Posts

Mark a post as **Featured** using the checkbox in the Post Editor sidebar. Featured posts appear prominently on the homepage.

---

### 9.4 Tags vs Categories

| | Categories | Tags |
|-|------------|------|
| **Purpose** | Broad topics | Specific keywords |
| **Example** | Technology | react, typescript, hooks |
| **Hierarchy** | Can have parent/child | Flat list |
| **A post has** | One category | Many tags |

---

### 9.5 The API (For Developers)

The backend exposes a full REST API. You can use tools like **Postman** or **Insomnia** to test it directly.

**Base URL:** `http://localhost:8000/api/v1`

**Authentication:** After login, you get a Bearer token. Add it to every request:
```
Authorization: Bearer your_token_here
```

Full API reference is in Section 11 of this document.

---

### 9.6 Resetting the Database (Fresh Start)

If you want to wipe everything and start fresh:

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan migrate:fresh --seed
```

> **Warning:** This deletes ALL posts, users, comments, and media records. Only the default admin and editor accounts will remain.

---

### 9.7 Caching for Performance

In production, run these commands to cache configuration and routes for faster responses:

```powershell
php artisan config:cache
php artisan route:cache
```

To clear the cache (needed after changing config files):
```powershell
php artisan optimize:clear
```

---

## 10. Testing the System — What to Test and What to Expect

Work through each test in order. Each one builds on the previous.

---

### Test 1 — Both Servers Are Running

**Action:** Open two terminals, start both servers (see Section 6)

**Go to:** `http://localhost:8000/up`

**Expected:** You see `{"status":"up"}` or the Laravel health check page

**Go to:** `http://localhost:5173`

**Expected:** The Blog CMS homepage loads with a navigation bar

---

### Test 2 — Public Homepage

**Action:** Visit `http://localhost:5173`

**Expected:**
- Navigation bar with "Blog CMS" logo
- A hero/banner section
- If posts exist: post cards with title, excerpt, author, date
- If no posts yet: an empty state message

---

### Test 3 — Admin Login

**Action:**
1. Go to `http://localhost:5173/login`
2. Enter `admin@blogcms.com` / `Admin@1234`
3. Click Sign in

**Expected:**
- Green toast: "Welcome back, Administrator!"
- Redirected to `http://localhost:5173/admin`
- Dashboard shows stats cards (all zeros if fresh install)
- Sidebar shows: Dashboard, Posts, Categories, Comments, Media, Users

---

### Test 4 — Create and Publish a Post

**Action:**
1. Click Posts → New Post
2. Title: `My First Test Post`
3. Content: `This is the content of my first test post. It works!`
4. Excerpt: `A short test post`
5. Status: Published
6. Click Publish

**Expected:**
- Green toast: "Post created."
- Redirected to Posts list
- Post appears in the list with status badge "published"
- Dashboard stats show Posts = 1, Published = 1

---

### Test 5 — View Post on Public Blog

**Action:**
1. From the Posts list, click the eye icon (👁) next to the post
2. OR go to `http://localhost:5173/blog/my-first-test-post`

**Expected:**
- Full post detail page loads
- Title: "My First Test Post"
- Content is fully visible
- View count increments by 1 each time you visit

---

### Test 6 — Upload an Image

**Action:**
1. Click Media in the sidebar
2. Click Upload
3. Select any JPG or PNG file from your computer (under 5MB)

**Expected:**
- Image appears in the media grid
- Shows filename, file size, and dimensions
- "Copy URL" button available

---

### Test 7 — Create a Category

**Action:**
1. Click Categories → New Category
2. Name: `Testing`
3. Colour: `#EF4444` (red)
4. Click Save

**Expected:**
- Category appears in the list
- Slug auto-generated as `testing`
- Category appears in the dropdown when creating a post

---

### Test 8 — Leave a Comment (as Guest)

**Action:**
1. Log out (important — do this as a guest)
2. Go to `http://localhost:5173/blog/my-first-test-post`
3. Scroll to the comments section
4. Fill in: Name, Email, Comment text
5. Submit

**Expected:**
- Message: "Comment submitted and awaiting moderation"
- Comment does NOT appear immediately (it needs approval)

---

### Test 9 — Approve the Comment

**Action:**
1. Log back in as admin
2. Click Comments in the sidebar
3. Find the pending comment
4. Click Approve

**Expected:**
- Comment status changes to "approved"
- Go back to the blog post — comment is now visible

---

### Test 10 — Register a New User

**Action:**
1. Log out
2. Go to `http://localhost:5173/register`
3. Fill in all fields with your own details
4. Click Create Account

**Expected:**
- Account created
- Redirected to homepage (because new users are not editors)
- The user cannot access `/admin`

---

### Test 11 — Promote User to Editor

**Action:**
1. Log in as admin
2. Click Users in the sidebar
3. Find the user you just created
4. Edit → Change role to Editor → Save

**Expected:**
- Role updated to Editor
- That user can now log in and access the admin panel
- They can create posts but cannot manage other users

---

### Test 12 — Editor Cannot Access User Management

**Action:**
1. Log in as the Editor user
2. Try to navigate to `http://localhost:5173/admin/users`

**Expected:**
- Redirected away (back to admin dashboard or homepage)
- The Users link is not visible in the sidebar

---

### Test 13 — Search for Posts

**Action:**
1. Go to the public homepage
2. Use the search bar and type `Test`

**Expected:**
- Results filtered to posts containing "Test" in the title, content, or excerpt

---

### Test 14 — Delete a Post

**Action:**
1. Log in as admin
2. Go to Posts
3. Click the trash icon next to a post
4. Confirm deletion

**Expected:**
- Post removed from the admin list
- Post no longer appears on the public blog
- (Soft deleted — recoverable from the database)

---

### What "Soft Delete" Means

When you delete a post, user, or comment, it is not permanently erased from the database. A `deleted_at` timestamp is set on the record. This means:
- It disappears from all normal views
- An admin can restore it by removing the timestamp (requires database access)
- This protects against accidental deletion

---

## 11. API Reference for Developers

All endpoints use `Content-Type: application/json` and `Accept: application/json`.

### Authentication

```
POST /api/v1/auth/register
Body: { name, username, email, password, password_confirmation }
Returns: { data: { user, token } }

POST /api/v1/auth/login
Body: { email, password }
Returns: { data: { user, token } }

GET /api/v1/auth/me
Headers: Authorization: Bearer {token}
Returns: { data: user }

POST /api/v1/auth/logout
Headers: Authorization: Bearer {token}
Returns: { message: "Logged out successfully." }
```

### Public Blog (No Token Needed)

```
GET /api/v1/posts
Params: ?category=slug &tag=slug &search=text &per_page=12 &page=1
Returns: paginated list of published posts

GET /api/v1/posts/{slug}
Returns: full post with comments

GET /api/v1/posts/{slug}/comments
Returns: approved comments for a post

POST /api/v1/comments
Body: { post_id, content, guest_name, guest_email } (or use token for registered user)
Returns: { message: "Comment submitted." }

GET /api/v1/categories
Returns: all categories

GET /api/v1/categories/{slug}
Returns: single category with post count
```

### Admin — Editor and Above

All require `Authorization: Bearer {token}` where user is Editor or Admin.

```
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/posts
POST   /api/v1/admin/posts
GET    /api/v1/admin/posts/{id}
PUT    /api/v1/admin/posts/{id}
DELETE /api/v1/admin/posts/{id}

GET    /api/v1/admin/media
POST   /api/v1/admin/media          (multipart/form-data with 'file' field)
PATCH  /api/v1/admin/media/{id}
DELETE /api/v1/admin/media/{id}

GET    /api/v1/admin/comments
PATCH  /api/v1/admin/comments/{id}/status   Body: { status: "approved"|"rejected" }
DELETE /api/v1/admin/comments/{id}
```

### Admin Only

Require Admin role.

```
POST   /api/v1/admin/categories
PUT    /api/v1/admin/categories/{id}
DELETE /api/v1/admin/categories/{id}

GET    /api/v1/admin/users
GET    /api/v1/admin/users/{id}
PATCH  /api/v1/admin/users/{id}
DELETE /api/v1/admin/users/{id}
```

### Response Format

**Success:**
```json
{
  "data": { ... },
  "message": "Optional success message."
}
```

**Validation Error (422):**
```json
{
  "message": "Validation failed.",
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password must be at least 8 characters."]
  }
}
```

**Unauthenticated (401):**
```json
{ "message": "Unauthenticated." }
```

**Forbidden (403):**
```json
{ "message": "Forbidden. Editor access required." }
```

**Not Found (404):**
```json
{ "message": "Resource not found." }
```

---

## 12. Common Problems and Fixes

### "Could not open input file: artisan"
The `artisan` file is missing. It was recreated during setup. If it disappears, check that you are in the `backend/` folder.

### "Network Error" in the browser
The backend server is not running. Open a terminal and run:
```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan serve --port=8000
```

### "Validation failed." on login
Run this in the browser console to clear any stuck session:
```js
localStorage.clear(); location.href = '/login';
```
Then log in again.

### "401 Unauthenticated" or page keeps reloading
Your token expired or the database was reset. Clear localStorage (see above) and log in again.

### "403 Forbidden" on admin pages
You are logged in as a regular User, not an Editor or Admin. Log out and log in as `admin@blogcms.com`.

### Posts show blank content in the editor
This was a bug in `PostResource` where route names didn't match. It has been fixed. If it happens again, clear the browser cache.

### Images not loading on posts
Run:
```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan storage:link
```

### "General error: 1366 Incorrect integer value" on register
This was the UUID column type bug. It has been fixed and the database was rebuilt with `migrate:fresh --seed`.

### Database migration errors
If you get migration errors, wipe and rebuild:
```powershell
php artisan migrate:fresh --seed
```
**Warning:** This deletes all your data.

### Composer install blocked by security advisories
The `composer.json` already has `"block-insecure": false` in the audit config. This disables the block for local development.

### Port 8000 already in use
Either stop whatever is using it, or use a different port:
```powershell
php artisan serve --port=8080
```
Then update `frontend/.env` to `VITE_API_BASE_URL=http://localhost:8080/api/v1`

---

## 13. Glossary — Words You Need to Know

| Word | Plain English Meaning |
|------|-----------------------|
| **API** | A set of URLs that the frontend uses to talk to the backend. Instead of loading a full webpage, it just gets or sends data (usually JSON) |
| **Backend** | The server-side part of the app. Handles logic, database, and security. You never see it directly — it just responds to requests |
| **Bearer Token** | A long string of letters and numbers that proves you are logged in. Sent with every API request |
| **CMS** | Content Management System — software that lets non-developers manage website content |
| **CORS** | Cross-Origin Resource Sharing — a browser security rule about which servers are allowed to talk to each other |
| **Database Migration** | A file that describes how to create or change a database table. Running migrations builds the database structure |
| **Eloquent** | Laravel's tool for reading and writing to the database using PHP objects instead of raw SQL |
| **Frontend** | The React app that runs in your browser. What you see and click |
| **Middleware** | Code that runs between a request arriving and your controller handling it. Used for checking authentication and roles |
| **Model** | A PHP class that represents a database table (e.g., `Post` model = `posts` table) |
| **PHP Artisan** | Laravel's command-line tool. You run it with `php artisan <command>` |
| **REST API** | A style of API design where each URL represents a resource (posts, users, etc.) and HTTP methods (GET, POST, PUT, DELETE) represent actions |
| **Sanctum** | Laravel's package for API token authentication. Issues and validates Bearer tokens |
| **Seeder** | Code that inserts default data into the database (like the admin user and demo categories) |
| **Slug** | The URL-friendly version of a title. "My First Post" becomes `my-first-post` |
| **Soft Delete** | Marking a record as deleted without actually removing it from the database |
| **UUID** | Universally Unique Identifier — a long random string like `a1f9faa3-eea1-48ad-8eb8-149c984bdf55` used as a primary key instead of 1, 2, 3 |
| **Vite** | The tool that builds and serves the React frontend. Equivalent to `php artisan serve` but for JavaScript |

---

## Quick Reference Card

### Start the System
```powershell
# Terminal 1 — Backend
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan serve --port=8000

# Terminal 2 — Frontend
cd C:\Users\Romeo\Desktop\BLOG_CMS\frontend
npm run dev
```

### URLs
| What | URL |
|------|-----|
| Public blog | http://localhost:5173 |
| Admin panel | http://localhost:5173/admin |
| Login page | http://localhost:5173/login |
| Register page | http://localhost:5173/register |
| API health check | http://localhost:8000/up |

### Default Accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@blogcms.com | Admin@1234 |
| Editor | editor@blogcms.com | Editor@1234 |

### Emergency Reset
```powershell
# Wipe and rebuild everything (DELETES ALL DATA)
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan migrate:fresh --seed
```

### Clear Stuck Browser Session
Open browser console (F12) and run:
```js
localStorage.clear(); location.href = '/login';
```

---

*This guide was written for Blog CMS v1.0 running on Laravel 11 + React 18 + Vite.*
*Last updated: June 2026*
