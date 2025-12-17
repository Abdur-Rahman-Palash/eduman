# 🗄️ Get Your Database Connection String

## Quick Setup (Choose One)

### Option 1: Neon (Recommended - 2 minutes)

1. **Sign up**: Go to https://neon.tech and click "Sign Up" (free)
2. **Create project**: Click "Create Project"
   - Name: `eduman` (or any name)
   - Region: Choose closest to you
   - Click "Create Project"
3. **Copy connection string**: 
   - You'll see a connection string like:
   ```
   postgresql://username:password@ep-xxx-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
   - Click "Copy" button
4. **Update .env file**:
   - Open `.env` file in your project root
   - Find `DATABASE_URL=`
   - Replace the value with your copied connection string:
   ```env
   DATABASE_URL="postgresql://username:password@ep-xxx-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
   ```
   - Save the file

### Option 2: Supabase (Alternative)

1. **Sign up**: Go to https://supabase.com and sign up (free)
2. **Create project**: Click "New Project"
   - Name: `eduman`
   - Database password: (save this!)
   - Region: Choose closest
   - Click "Create new project"
3. **Get connection string**:
   - Go to Settings → Database
   - Scroll to "Connection string"
   - Select "URI" tab
   - Copy the connection string
4. **Update .env file**:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxx.supabase.co:5432/postgres"
   ```

### Option 3: Local PostgreSQL

If you have PostgreSQL installed locally:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/eduman"
```

## After Setting DATABASE_URL

1. **Run migrations**:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

2. **Test connection**:
   ```bash
   npm run db:studio
   ```
   This opens Prisma Studio - if it works, your database is connected!

3. **Start your app**:
   ```bash
   npm run dev
   ```

## ✅ Verify It's Working

After updating DATABASE_URL, try registering a user again. The error should be gone!

## 🆘 Still Having Issues?

- Make sure there are no extra spaces in your DATABASE_URL
- Make sure the connection string is in quotes: `DATABASE_URL="..."`
- Check that your database provider allows connections (some require IP whitelisting)
- For Neon/Supabase, make sure `?sslmode=require` is included

