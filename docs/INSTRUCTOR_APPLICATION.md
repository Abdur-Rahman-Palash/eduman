# Instructor Application Feature

## Overview
The "Teach on EduManage" feature allows students to apply to become instructors on the platform. The process includes:
1. Student submits application with profile details
2. Admin reviews and approves/rejects application
3. Approved users get INSTRUCTOR role assigned
4. Can re-apply if rejected

## Database Schema
Added `InstructorApplication` model to `prisma/schema.prisma`:

```prisma
model InstructorApplication {
  id                    String                  @id @default(cuid())
  userId                String                  @unique
  name                  String
  profileImage          String?
  experienceLevel       String                  @default("BEGINNER")
  title                 String
  category              String
  status                InstructorApplicationStatus @default(PENDING)
  rejectionReason       String?
  
  user                  User                    @relation("UserInstructorApplication", fields: [userId], references: [id], onDelete: Cascade)
  
  appliedAt             DateTime                @default(now())
  reviewedAt            DateTime?
  updatedAt             DateTime                @updatedAt
  
  @@index([userId])
  @@index([status])
}
```

Also added `InstructorApplicationStatus` enum:
```prisma
enum InstructorApplicationStatus {
  PENDING
  APPROVED
  REJECTED
}
```

## Migration
To apply the schema changes to your database:

```bash
npx prisma migrate dev --name add_instructor_application
```

If using Neon (production), generate the migration file:
```bash
npx prisma migrate dev --create-only --name add_instructor_application
npx prisma migrate deploy
```

## Files Created

### 1. Server Actions (`app/actions/instructor.js`)
- `getInstructorApplicationStatus()` - Get user's application status
- `submitInstructorApplication(formData)` - Submit/resubmit application
- `getCourseCategories()` - Get list of available categories

### 2. Form Component (`components/teach/InstructorApplicationForm.js`)
Client component for the instructor application form with:
- Name field (pre-filled from profile)
- Profile image upload
- Email field (read-only)
- Experience level dropdown (Beginner, Mid, Experienced)
- Professional title field
- Category selector (min 5 options)
- Form validation and submission

### 3. Teach Page (`app/teach/page.js`)
Protected route at `/teach` that:
- Shows form for new applicants
- Shows status message for pending applications
- Shows rejection reason and re-apply option for rejected users
- Shows "Already Instructor" message for approved instructors
- Displays instructor requirements

### 4. Middleware Updates (`middleware.js`)
Added `/teach` route protection:
- Protected by authentication
- Accessible to all logged-in users
- Redirects unauthenticated users to `/auth/signin`

## User Flows

### Apply as Instructor
1. User navigates to `/teach`
2. If already instructor → sees welcome message with dashboard link
3. If pending application → sees status message
4. If rejected → sees rejection reason and option to reapply
5. If new/can reapply → fills out form and submits
6. Application created with PENDING status

### Admin Approval (To be implemented)
Admin can:
1. View pending applications in admin dashboard
2. Approve application → User role changed to INSTRUCTOR
3. Reject application with reason → Can be re-applied

### Form Validation
- Required fields: name, experienceLevel, title, category
- Category must be in predefined list
- Experience level: BEGINNER, MID, or EXPERIENCED
- Only one active application per user (old one deleted on resubmit)

## Categories Available
- Web Development
- Mobile Development
- Data Science
- Machine Learning
- UI/UX Design
- Business
- Marketing
- Photography
- Video Production
- Music Production

## Status Flow
```
NEW USER
   ↓
APPLY → InstructorApplication.status = PENDING
   ↓
ADMIN REVIEWS
   ↓
   ├─→ APPROVED → User.role = INSTRUCTOR
   │
   └─→ REJECTED → InstructorApplication.rejectionReason = "reason"
                      ↓
                   CAN REAPPLY → Delete old application, create new one
```

## TODO (Admin Dashboard)
- [ ] Create admin dashboard page for application reviews
- [ ] Add approve/reject functionality with reason
- [ ] Add batch approval/rejection
- [ ] Email notifications to applicants
- [ ] Audit log for admin actions
