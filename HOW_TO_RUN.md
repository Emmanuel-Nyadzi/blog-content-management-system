# How to Run the Blog CMS
### Step-by-step from zero to a working system

---

## What You Need Running at the Same Time

```
Terminal 1          Terminal 2          Your Browser
──────────         ──────────          ────────────
php artisan   +    npm run dev   =     localhost:5173
serve               (frontend)          (the website)
(backend)
```

Both terminals must stay open the whole time.
Closing either one stops that part of the system.

---

## PART A — First Time Only

Do Part A once when you first set up the project.
After that, skip straight to Part B every time.

---

### A1 — Create the Database

Open MySQL Workbench, HeidiSQL, or any MySQL tool and run:

```sql
CREATE DATABASE blog_cms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### A2 — Install Backend Dependencies

Open PowerShell and run:

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
composer install
```

Wait for it to finish. You will see a list of packages being downloaded.

---

### A3 — Create the Backend Environment File

```powershell
copy .env.example .env
```

Now open `backend\.env` in any text editor and find this section:

```
DB_DATABASE=blog_cms
DB_USERNAME=root
DB_PASSWORD=
```

If your MySQL has a password, type it after `DB_PASSWORD=`.
If MySQL has no password, leave it blank.
Save and close the file.

---

### A4 — Generate the App Key

```powershell
php artisan key:generate
```

You should see:

```
INFO  Application key set successfully.
```

---

### A5 — Build the Database Tables and Add Demo Data

```powershell
php artisan migrate --seed
```

You should see each migration run with a green DONE:

```
INFO  Running migrations.

  create_roles_table ............. DONE
  create_users_table ............. DONE
  create_personal_access_tokens_table ... DONE
  create_categories_table ........ DONE
  create_media_table ............. DONE
  create_posts_table ............. DONE
  create_comments_table .......... DONE

INFO  Seeding database.
```

---

### A6 — Create the Storage Link

This lets uploaded images be served from the browser.

```powershell
php artisan storage:link
```

You should see:

```
INFO  The [public/storage] link has been connected to [storage/app/public].
```

---

### A7 — Install Frontend Dependencies

Open a **second** PowerShell window and run:

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\frontend
npm install
```

Wait for it to finish. This may take a minute or two.

---

### A8 — Create the Frontend Environment File

```powershell
copy .env.example .env
```

Open `frontend\.env` and confirm it contains exactly this:

```
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME="Blog CMS"
```

Leave it as is. No changes needed.

---

**First-time setup is complete. Now move to Part B.**

---

## PART B — Every Time You Want to Use the System

Do this every time you sit down to use the Blog CMS.

---

### Step 1 — Open Two PowerShell Windows

You need two separate terminal windows open at the same time.

---

### Step 2 — Start the Backend (Terminal 1)

In the first PowerShell window:

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan serve --port=8000
```

**Wait until you see this:**

```
INFO  Server running on [http://127.0.0.1:8000].

  Press Ctrl+C to stop the server
```

Do not close this window.

---

### Step 3 — Start the Frontend (Terminal 2)

In the second PowerShell window:

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\frontend
npm run dev
```

**Wait until you see this:**

```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Do not close this window.

---

### Step 4 — Open the Website

Open your browser and go to:

```
http://localhost:5173
```

You should see the Blog CMS homepage.

---

### Step 5 — Log In

Go to `http://localhost:5173/login` and enter:

```
Email:    admin@blogcms.com
Password: Admin@1234
```

Click **Sign in**.

You will be taken to the Admin Dashboard at `http://localhost:5173/admin`.

---

### Step 6 — Use the System

You are now fully running. Use the sidebar to navigate:

| Sidebar Item | What It Does |
|---|---|
| Dashboard | Overview stats and recent activity |
| Posts | Write, edit, publish, delete articles |
| Categories | Organise posts into groups |
| Comments | Approve or reject reader comments |
| Media | Upload and manage images |
| Users | Manage accounts and roles (Admin only) |

---

### Step 7 — Stop the System When Done

Go to **Terminal 1** and press `Ctrl + C` — this stops the backend.

Go to **Terminal 2** and press `Ctrl + C` — this stops the frontend.

---

## PART C — Verify Everything Is Working

Run these checks if something seems wrong.

---

### Check 1 — Is the Backend Running?

Open your browser and go to:

```
http://localhost:8000/up
```

**Good:** You see a response (JSON or a status page)

**Bad:** Page cannot be reached — backend is not running. Go to Terminal 1 and start it.

---

### Check 2 — Is the Frontend Running?

Open your browser and go to:

```
http://localhost:5173
```

**Good:** The Blog CMS homepage loads

**Bad:** Site cannot be reached — frontend is not running. Go to Terminal 2 and start it.

---

### Check 3 — Can You Log In?

Go to `http://localhost:5173/login`

Enter `admin@blogcms.com` / `Admin@1234`

**Good:** Green message "Welcome back, Administrator!" and you are taken to the dashboard

**Bad:** See the fix table below

---

## Quick Fix Table

| Error You See | What It Means | Fix |
|---|---|---|
| "Network Error" | Backend is not running | Start Terminal 1: `php artisan serve --port=8000` |
| Page cannot be reached | Frontend is not running | Start Terminal 2: `npm run dev` |
| Blank page or white screen | Frontend crashed | Check Terminal 2 for errors |
| "Validation failed." on login | Session is stuck | Run in browser console: `localStorage.clear(); location.href='/login'` |
| "Unauthenticated" | Token expired | Log out and log back in |
| "Forbidden" | Wrong role | Log in as `admin@blogcms.com` instead |
| Images not showing | Storage link missing | Run: `php artisan storage:link` |
| Database errors | Tables missing | Run: `php artisan migrate --seed` |

---

## Emergency — Full Reset

If everything is broken and you want a clean start:

```powershell
cd C:\Users\Romeo\Desktop\BLOG_CMS\backend
php artisan migrate:fresh --seed
```

> This deletes ALL posts, comments, media records, and users
> except the default admin and editor accounts.

After the reset, start the system normally from Step 1 of Part B.

---

## Default Login Accounts

| Role | Email | Password | Can Do |
|---|---|---|---|
| Admin | admin@blogcms.com | Admin@1234 | Everything |
| Editor | editor@blogcms.com | Editor@1234 | Write posts, upload media, moderate comments |

---

## Important URLs

| Page | URL |
|---|---|
| Public blog homepage | http://localhost:5173 |
| Admin dashboard | http://localhost:5173/admin |
| Login | http://localhost:5173/login |
| Register | http://localhost:5173/register |
| Backend health check | http://localhost:8000/up |

---

*Keep both terminal windows open the entire time you use the system.*
*Closing either one will break the website.*
