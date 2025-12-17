# EduManage - Enterprise SaaS Learning Management System

A production-ready, scalable Learning Management System (LMS) built with Next.js 14 App Router, designed for instructors, students, and administrators.

## 🎯 Overview

EduManage is a comprehensive SaaS platform for creating, managing, and selling online courses. It features:

- **Multi-role system**: SUPER_ADMIN, ADMIN, INSTRUCTOR, STUDENT
- **Complete course management**: Modules, lessons, quizzes, assignments
- **Student enrollment & progress tracking**
- **Integrated Stripe payments** for course monetization
- **Discussion forums** for student collaboration
- **Analytics dashboard** for insights
- **Certificates** upon course completion
- **Fully responsive** mobile-first design
- **SEO optimized** with metadata

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: JavaScript/JSX (no TypeScript)
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Authentication**: NextAuth.js v5
- **Payments**: Stripe
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI + shadcn/ui patterns
- **Forms**: React Hook Form
- **State Management**: TanStack Query (React Query)
- **Hosting**: Vercel (Recommended)

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database (free at [neon.tech](https://neon.tech))
- Stripe account (free at [stripe.com](https://stripe.com))

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/eduman.git
cd eduman

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Configure Neon PostgreSQL, Stripe, and NextAuth in .env.local

# Initialize database
npx prisma migrate dev

# Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📖 Documentation

See [SETUP.md](./SETUP.md) for comprehensive setup and configuration guide.

## 🏗️ Project Structure

```
app/
  ├── api/              # API routes
  ├── actions/          # Server actions
  ├── components/       # React components
  ├── auth/             # Authentication pages
  ├── dashboard/        # Student dashboard
  ├── courses/          # Course pages
  ├── instructor/       # Instructor pages
  ├── admin/            # Admin panel
  ├── layout.js         # Root layout
  ├── page.js           # Home page
  └── globals.css       # Global styles

lib/
  ├── auth.js           # NextAuth config
  ├── prisma.js         # Prisma client
  ├── stripe.js         # Stripe client
  └── hooks/            # Custom hooks

prisma/
  └── schema.prisma     # Database schema

middleware.js           # Route protection

```

## 👥 User Roles

| Role | Capabilities |
|------|-------------|
| **STUDENT** | Enroll, learn, submit work, discuss |
| **INSTRUCTOR** | Create/manage courses, track students |
| **ADMIN** | Moderate content, manage users |
| **SUPER_ADMIN** | Full system access |

## 🔐 Security Features

- ✅ Bcryptjs password hashing
- ✅ NextAuth.js authentication
- ✅ Middleware-based route protection
- ✅ Role-based access control (RBAC)
- ✅ Prisma ORM for SQL injection prevention
- ✅ CSRF protection
- ✅ Environment variable validation
- ✅ Secure session management

## 💳 Payment Integration

Stripe integration for:
- Course purchases
- Subscription management
- Payment history
- Automated invoicing
- Webhook handling

## 📊 Analytics

- Student progress tracking
- Course enrollment metrics
- Instructor earnings
- Platform-wide insights
- Custom report generation

## 🎨 UI/UX Features

- Professional dark/light themes
- Mobile-responsive design
- Accessibility (WCAG 2.1)
- Smooth animations
- Modern component library
- Loading states and error handling

## 🚀 Deployment

**SaaS-Ready MVP** - Deploy to Vercel in minutes!

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide.

Quick steps:
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Run database migrations
5. Configure Stripe webhook

**Production-Ready Features:**
- ✅ Optimized for Vercel Edge Network
- ✅ Serverless functions configured
- ✅ Database connection pooling
- ✅ Security headers enabled
- ✅ Environment variable management
- ✅ Automated builds and deployments
4. Deploy automatically

See [SETUP.md](./SETUP.md) for detailed deployment guide.

## 📝 Environment Variables

Required environment variables:
```
DATABASE_URL              # PostgreSQL connection string
NEXTAUTH_URL             # Your app URL
NEXTAUTH_SECRET          # Random 32+ character secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
```

Optional:
```
GITHUB_ID, GITHUB_SECRET
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
SENDGRID_API_KEY
```

See `.env.example` for all options.

## 🧪 Testing

```bash
npm run test
npm run test:coverage
```

## 📚 Key Features Implemented

### Authentication
- [x] Email/password signup
- [x] Email/password signin
- [x] OAuth (Google, GitHub)
- [x] Session management
- [x] Password reset flow
- [x] Account verification

### Courses
- [x] Create & publish courses
- [x] Organize with modules
- [x] Multiple lesson types
- [x] Categories & levels
- [x] Search & filtering
- [x] Student reviews

### Learning
- [x] Progress tracking
- [x] Quizzes with scoring
- [x] Assignments
- [x] Certificates
- [x] Discussion forums
- [x] Resource downloads

### Payments
- [x] Stripe integration
- [x] Course purchases
- [x] Subscriptions
- [x] Payment history
- [x] Invoice generation

### Admin
- [x] User management
- [x] Content moderation
- [x] Analytics dashboard
- [x] Payment management
- [x] System settings

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md)

## 📄 License

MIT License - see [LICENSE](./LICENSE)

## 💬 Support

- 📧 Email: support@eduman.app
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/eduman/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/eduman/discussions)

## 🙏 Acknowledgments

Built with [Next.js](https://nextjs.org/), [Prisma](https://www.prisma.io/), [NextAuth.js](https://next-auth.js.org/), [Stripe](https://stripe.com/), and [Tailwind CSS](https://tailwindcss.com/).

---

**Ready to launch your online learning platform? Start with EduManage! 🚀**
