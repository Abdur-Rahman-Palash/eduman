# 🚀 Deployment Guide - Vercel

## Prerequisites

- GitHub account
- Vercel account (free tier available)
- Database (Neon, Supabase, or PostgreSQL)
- Stripe account (for payments)

## Step-by-Step Deployment

### 1. Prepare Your Repository

```bash
# Ensure all changes are committed
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2. Deploy to Vercel

#### Option A: Via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)
   - **Install Command**: `npm install` (auto-detected)

#### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

### 3. Configure Environment Variables

In Vercel Dashboard → Project Settings → Environment Variables, add:

#### Required Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require

# NextAuth
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-secret-key-minimum-32-characters

# Stripe (Optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

#### Optional Variables

```env
# OAuth Providers
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_ID=your-github-client-id
GITHUB_SECRET=your-github-client-secret

# App URL
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Email Service (Optional)
SENDGRID_API_KEY=your-sendgrid-key
```

### 4. Run Database Migrations

After deployment, run migrations:

```bash
# Via Vercel CLI
vercel env pull .env.local
npx prisma migrate deploy

# Or via Vercel Dashboard → Deployments → View Function Logs
# Add a build script that runs migrations
```

### 5. Configure Stripe Webhook

1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-domain.vercel.app/api/webhooks/stripe`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

### 6. Verify Deployment

1. Visit your deployed URL: `https://your-project.vercel.app`
2. Test authentication flow
3. Test course creation (if instructor)
4. Test payment flow (if configured)

## Post-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Stripe webhook configured
- [ ] OAuth providers configured (if using)
- [ ] Custom domain added (optional)
- [ ] SSL certificate active (automatic)
- [ ] Analytics enabled (optional)

## Performance Optimization

### Enable Edge Functions (Optional)

For better performance, move API routes to Edge Runtime:

```javascript
export const runtime = 'edge';
```

### Optimize Images

Ensure images are optimized:
- Use Next.js Image component
- Configure `next.config.mjs` with image domains

### Database Connection Pooling

For production, use connection pooling:
- Neon: Automatic pooling
- Supabase: Connection pooler URL
- Other: Use PgBouncer or similar

## Monitoring & Analytics

### Vercel Analytics

Enable in Vercel Dashboard → Analytics

### Error Tracking

Consider adding:
- Sentry
- LogRocket
- Vercel Logs

## Troubleshooting

### Build Failures

1. Check build logs in Vercel Dashboard
2. Ensure all dependencies are in `package.json`
3. Verify Node.js version compatibility

### Database Connection Issues

1. Verify `DATABASE_URL` is correct
2. Check database allows connections from Vercel IPs
3. Ensure SSL is enabled (`?sslmode=require`)

### Authentication Issues

1. Verify `NEXTAUTH_URL` matches your domain
2. Check `NEXTAUTH_SECRET` is set
3. Ensure OAuth redirect URLs are configured

## Scaling Considerations

- **Database**: Use connection pooling
- **CDN**: Vercel Edge Network (automatic)
- **Caching**: Implement Redis for sessions (optional)
- **Rate Limiting**: Use Vercel Edge Middleware

## Security Best Practices

1. ✅ Never commit `.env` files
2. ✅ Use strong `NEXTAUTH_SECRET`
3. ✅ Enable 2FA on Vercel account
4. ✅ Regularly update dependencies
5. ✅ Monitor security alerts

## Support

- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs

