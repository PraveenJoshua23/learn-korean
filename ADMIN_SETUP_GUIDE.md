# Admin Account Setup Guide

## Quick Start

### Step 1: Register a Regular Account
First, register a regular user account through your frontend application at the registration page.

### Step 2: Make the User an Admin

Navigate to the backend directory and run the admin script:

```bash
cd korean-learning-backend
python make_admin.py your-email@example.com
```

**Example:**
```bash
python make_admin.py admin@koreanlearning.com
```

### Step 3: List All Users (Optional)

To see all users in the database:

```bash
python make_admin.py --list
```

This will show all users with their admin/premium status.

## What Changed

### Backend Changes:
1. **Added `is_admin` field** to the User model
2. **Created `get_admin_user()` helper** function to protect admin endpoints
3. **Updated admin endpoints** to require admin access (currently applied to vocabulary create endpoint)

### Database Migration:
The `is_admin` column will be automatically added when you restart the backend server (SQLAlchemy will handle it).

## Security Notes

### Current Implementation:
- Admin endpoints now check for `is_admin = True`
- The vocabulary create endpoint has been updated to use `get_admin_user()`
- Other admin endpoints still use `get_current_user()` (any authenticated user can access)

### Recommended: Secure All Admin Endpoints

To fully secure all admin endpoints, replace `current_user: User = Depends(get_current_user)` with `admin_user: User = Depends(get_admin_user)` in these endpoints:

**Vocabulary Management:**
- ✅ `POST /api/admin/vocabulary` (already secured)
- ⚠️ `PUT /api/admin/vocabulary/{id}` 
- ⚠️ `DELETE /api/admin/vocabulary/{id}`

**Grammar Management:**
- ⚠️ `POST /api/admin/grammar`
- ⚠️ `PUT /api/admin/grammar/{id}`
- ⚠️ `DELETE /api/admin/grammar/{id}`

**Category Management:**
- ⚠️ `GET /api/admin/categories`
- ⚠️ `POST /api/admin/categories`
- ⚠️ `PUT /api/admin/categories/{id}`
- ⚠️ `DELETE /api/admin/categories/{id}`

## Testing Your Admin Access

1. **Restart your backend server** to apply the database changes:
   ```bash
   cd korean-learning-backend
   python main.py
   ```

2. **Login with your admin account** in the frontend

3. **Navigate to the admin dashboard** and try creating/editing content

4. **Check the logs** - you should see admin actions logged with your email

## Troubleshooting

### "User not found" error
- Make sure you've registered the account first through the frontend
- Check the email spelling matches exactly

### "Admin access required" error
- Verify the user was made admin: `python make_admin.py --list`
- Make sure you're logged in with the admin account
- Try logging out and logging back in to refresh your token

### Database not updating
- Restart the backend server after running the make_admin script
- Check that the database file exists: `korean_learning.db`

## Alternative: Direct Database Update

If you prefer to manually update the database:

```sql
-- Using SQLite
sqlite3 korean_learning.db
UPDATE users SET is_admin = 1 WHERE email = 'your-email@example.com';
.quit
```

## Next Steps

After setting up your admin account:
1. Login to the frontend with your admin credentials
2. Navigate to `/admin` route
3. Start managing vocabulary, grammar, and categories!
