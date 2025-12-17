# Quick Start Guide

## 🚀 Get Your App Running in 5 Minutes

### Step 1: Set Up Database (2 minutes)

**Option A: Neon (Recommended - Easiest)**
1. Go to https://neon.tech and sign up (free)
2. Click "Create Project"
3. Copy the connection string (it looks like: `postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname?sslmode=require`)
4. Open your `.env` file and replace `DATABASE_URL` with the copied string

**Option B: Supabase**
1. Go to https://supabase.com and sign up (free)
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string
5. Update `DATABASE_URL` in your `.env` file

### Step 2: Configure NextAuth Secret (30 seconds)

Your `.env` file needs a `NEXTAUTH_SECRET`. Run this to generate one:

```bash
node scripts/setup-env.js
```

Or manually add to `.env`:
```
NEXTAUTH_SECRET="your-generated-secret-here"
```

### Step 3: Run Database Migrations (1 minute)

```bash
# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma migrate dev --name init
```

### Step 4: Start Development Server (30 seconds)

```bash
npm run dev
```

### Step 5: Test Registration

1. Open http://localhost:3000
2. Click "Sign Up"
3. Create an account
4. You should be redirected to the dashboard!

## ✅ Verification Checklist

- [ ] DATABASE_URL is set (not a placeholder)
- [ ] NEXTAUTH_SECRET is set (32+ characters)
- [ ] Database migrations completed successfully
- [ ] Development server is running
- [ ] Can register a new user

## 🐛 Troubleshooting

### "Failed to register user"
- ✅ Check DATABASE_URL is correct
- ✅ Run `npx prisma migrate dev`
- ✅ Verify database is accessible

### "Can't reach database server"
- ✅ Check if DATABASE_URL is correct
- ✅ Ensure database server is running (for local PostgreSQL)
- ✅ For cloud databases, check if your IP is whitelisted

### "NEXTAUTH_SECRET is missing"
- ✅ Add NEXTAUTH_SECRET to .env file
- ✅ Generate one using: `node scripts/setup-env.js`

## 📚 Need More Help?

See `SETUP_DATABASE.md` for detailed database setup instructions.

