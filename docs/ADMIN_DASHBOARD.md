# Admin Dashboard - Complete Documentation

## Overview
The Admin Dashboard provides comprehensive management tools for EduManage administrators to:
- Review and approve instructor applications
- Manage user accounts and roles
- Approve/reject courses
- Monitor course progress and engagement
- View administrative statistics

---

## Dashboard Layout (`app/admin/layout.js`)

**Protected Route:** Requires SUPER_ADMIN or ADMIN role

**Features:**
- Sticky header with admin info
- Sidebar navigation (4 main routes)
- Admin status indicator
- Responsive design with mobile support

**Navigation Items:**
- 📋 Teacher Requests
- 👥 Users  
- 📚 All Courses
- 👤 Profile

---

## Routes & Pages

### 1. Teacher Requests (`/admin/teacher-requests`)
**Type:** Client Component

**Purpose:** Approve/reject instructor applications with role updates

**Displays:**
- Table of pending instructor applications
- Columns:
  - Applicant name and image
  - Email address
  - Professional title
  - Category
  - Experience level badge
  - Application date
  - Action buttons (Approve/Reject)

**Features:**

#### Approve Button
- One-click approval
- User role automatically changed to INSTRUCTOR
- Application removed from table
- Success notification

#### Reject Button
- Opens modal for rejection reason
- Textarea for detailed feedback
- Reason saved to application
- User can re-apply later
- Modal closes on success

**Table Structure:**
```
┌─────────────────────────────────────────┐
│ Applicant | Email | Title | Category... │
├─────────────────────────────────────────┤
│ John Doe  | ...   | ...   | ...         │
│ [Approve] [Reject]                      │
└─────────────────────────────────────────┘
```

---

### 2. Users (`/admin/users`)
**Type:** Client Component

**Purpose:** Manage user accounts and promote users to admin

**Features:**

#### Search
- Server-side search by email or name
- Real-time filtering
- Case-insensitive search
- Shows total user count

#### Pagination
- 10 users per page
- Previous/Next buttons
- Page number buttons (1, 2, 3...)
- Disabled when at first/last page

#### User Table
| Column | Content |
|--------|---------|
| User | Name + profile image |
| Email | Email address |
| Role | SUPER_ADMIN / ADMIN / INSTRUCTOR / STUDENT |
| Joined | Account creation date |
| Actions | Make Admin / Remove Admin button |

#### User Actions

**Make Admin Button**
- Only appears for non-admin users
- Promotes user to ADMIN role
- One-click action with confirmation
- User can then manage other users

**Remove Admin Button**
- Only appears for ADMIN users
- Demotes user back to STUDENT role
- One-click action with confirmation
- Cannot remove SUPER_ADMIN role

**Display:**
```
Total Users: 150

[Search box]  [Total Count]

┌──────────────────────────┐
│ User | Email | Role ...  │
├──────────────────────────┤
│ ...                      │
│ [Previous] [1][2][3][Next]
└──────────────────────────┘
```

---

### 3. All Courses (`/admin/courses`)
**Type:** Client Component

**Purpose:** Approve/reject courses and monitor progress

**Features:**

#### Status Filter
- All (shows all courses)
- Draft (pending approval)
- Published (approved courses)
- Tab-like buttons, selected state highlighted

#### Course Table
| Column | Content |
|--------|---------|
| Title | Course name |
| Instructor | Instructor name |
| Status | DRAFT or PUBLISHED badge |
| Price | Course price in USD |
| Created | Course creation date |
| Actions | Status-dependent buttons |

#### Course Actions

**For DRAFT Courses:**
- ✓ **Approve** → Status changes to PUBLISHED
- ✗ **Reject** → Opens modal for rejection reason

**For PUBLISHED Courses:**
- 📊 **Progress** → Links to `/admin/courses/[id]` for detailed stats

#### Rejection Modal
- Textarea for rejection reason
- Reject and Cancel buttons
- Reason shown to instructor

**Display:**
```
[All] [Draft] [Published]

┌──────────────────────────────┐
│ Title | Instructor | Status  │
├──────────────────────────────┤
│ ...                          │
│ [Approve] [Reject]           │
│                              │
│ [Previous] [1][2][Next]      │
└──────────────────────────────┘
```

---

### 4. Course Progress (`/admin/courses/[id]`)
**Type:** Client Component
**Route Param:** `id` = course ID

**Purpose:** Monitor individual course content and student engagement

**Displays:**

#### Header
- Course title
- Status badge (DRAFT or PUBLISHED)
- Instructor name

#### Progress Cards Grid (5 columns)
1. **Total Enrollments** - Number of students enrolled
2. **Modules** - Number of course sections
3. **Lessons** - Total lessons across all modules
4. **Assignments** - Total assignments in course
5. **Submissions** - Total student submissions

**Card Format:**
```
┌──────────────────┐
│ Total Enrollments│
│       42         │
└──────────────────┘
```

#### Engagement Metrics Section
- **Avg Submissions per Enrollment** - Divides total submissions by enrollments
- **Course Completeness** - Visual indicator (setup quality)
- Progress bars with color coding

#### Course Summary
- Status
- Instructor name and email
- Course structure (X modules, Y lessons)
- Learning activities (Z assignments)

#### Status Recommendations
Displays contextual advice:
- ✓ Course is set up (if published)
- ⚠ No modules yet
- ⚠ No assignments
- ⚠ Low engagement
- ✓ Strong student engagement (if high submission rate)

---

### 5. Admin Profile (`/admin/profile`)
**Type:** Server Component

**Displays:**
- Profile picture and name
- Email address
- Admin role
- Member since date
- Bio (if provided)
- Phone (if provided)

**Sections:**

#### Admin Information
- Read-only profile display
- Account metadata
- Join date

#### Admin Permissions
- List of admin capabilities:
  - Manage teacher applications
  - Approve/Reject courses
  - Manage user roles
  - View analytics
  - Monitor course progress

#### Security Note
- Inform about editing restrictions
- Suggest contacting admin for changes

---

## Server Actions (`app/actions/admin.js`)

### User Management

#### `getUsers(page, search)`
**Purpose:** Fetch paginated users with search
```javascript
getUsers(1, "john@example.com")
// Returns: { users, total, pages, currentPage, pageSize }
```

#### `makeUserAdmin(userId)`
**Purpose:** Promote user to ADMIN role
```javascript
makeUserAdmin("user-id-123")
// Returns: { success, user, message }
```

#### `removeAdminRole(userId)`
**Purpose:** Demote admin back to STUDENT
```javascript
removeAdminRole("admin-id-456")
// Returns: { success, user, message }
```

### Course Management

#### `getAllCourses(status, page)`
**Purpose:** Fetch courses with optional status filter
```javascript
getAllCourses("DRAFT", 1)
// Returns: { courses, total, pages, currentPage }
```

#### `approveCourse(courseId)`
**Purpose:** Publish course (DRAFT → PUBLISHED)
```javascript
approveCourse("course-id-789")
// Returns: { success, course, message }
```

#### `rejectCourse(courseId, reason)`
**Purpose:** Reject course with reason
```javascript
rejectCourse("course-id-789", "Incomplete content")
// Returns: { success, course, message }
```

#### `getCourseProgress(courseId)`
**Purpose:** Get detailed course stats
```javascript
getCourseProgress("course-id-789")
// Returns: { course, stats: { totalEnrollments, totalModules, ... } }
```

### Dashboard

#### `getDashboardStats()`
**Purpose:** Get high-level platform statistics
```javascript
getDashboardStats()
// Returns: {
//   totalUsers, instructorCount, studentCount,
//   totalCourses, publishedCourses, draftCourses,
//   pendingApplications
// }
```

#### `getRecentActivities(limit)`
**Purpose:** Get recent platform activities
```javascript
getRecentActivities(10)
// Returns: Array of recent actions (applications, courses, enrollments)
```

---

## Data Flow

### Approving an Instructor Application
```
Admin Views /admin/teacher-requests
         ↓
Table shows PENDING applications
         ↓
Admin clicks [Approve]
         ↓
Confirmation dialog
         ↓
Server action: approveApplication(appId)
         ↓
1. Update application.status = "APPROVED"
2. Update user.role = "INSTRUCTOR"
3. Set application.reviewedAt
         ↓
Success message
         ↓
Table updates (app removed)
```

### Rejecting an Instructor Application
```
Admin Views /admin/teacher-requests
         ↓
Admin clicks [Reject]
         ↓
Modal opens for reason input
         ↓
Admin enters rejection reason
         ↓
Admin clicks [Reject] in modal
         ↓
Server action: rejectApplication(appId, reason)
         ↓
1. Update application.status = "REJECTED"
2. Save application.rejectionReason
3. Set application.reviewedAt
         ↓
User can reapply later (old app will be deleted)
         ↓
Success message, modal closes
```

### Approving a Course
```
Admin Views /admin/courses
         ↓
Filters to show DRAFT courses
         ↓
Reviews course in table
         ↓
Admin clicks [Approve]
         ↓
Confirmation dialog
         ↓
Server action: approveCourse(courseId)
         ↓
1. Update course.status = "PUBLISHED"
         ↓
Success message
         ↓
Course moves to PUBLISHED section
```

### Viewing Course Progress
```
Admin Views /admin/courses
         ↓
Clicks [Progress] on published course
         ↓
Route to /admin/courses/[id]
         ↓
Load course.stats:
  - Total enrollments
  - Modules count
  - Lessons count
  - Assignments count
  - Submissions count
         ↓
Display cards with metrics
         ↓
Show engagement analysis
         ↓
Display contextual recommendations
```

### Promoting User to Admin
```
Admin Views /admin/users
         ↓
Searches for user (optional)
         ↓
Finds user with [Make Admin] button
         ↓
Clicks [Make Admin]
         ↓
Confirmation dialog
         ↓
Server action: makeUserAdmin(userId)
         ↓
1. Update user.role = "ADMIN"
         ↓
Button changes to [Remove Admin]
         ↓
User can now access admin dashboard
```

---

## Key Features

✅ **Instructor Application Management**
- View pending applications in table
- Approve with single click
- Reject with detailed reason feedback
- Automatic role assignment on approval

✅ **User Management**
- Server-side search by email/name
- Pagination (10 per page)
- Make/Remove admin roles
- Cannot remove SUPER_ADMIN role

✅ **Course Approval**
- Filter by status (All/Draft/Published)
- Approve/Reject with reasons
- Progress tracking (enabled only for approved courses)

✅ **Course Progress Monitoring**
- Visual cards showing key metrics
- Engagement analysis
- Context-aware recommendations
- Instructor contact information

✅ **Admin Profile**
- View admin information
- List of admin permissions
- Account metadata display

---

## Authorization & Security

All admin routes are protected by:

1. **Authentication:** User must be logged in
2. **Authorization:** User must have ADMIN or SUPER_ADMIN role
3. **Middleware:** Protected at `/admin/*` in middleware.js
4. **Server-side verification:** Each server action checks admin role

**Super Admin** has all permissions, cannot be demoted.
**Admin** can manage everything except super admin operations.

---

## UI Patterns

### Tables
- Hover effects for interactivity
- Role badges with color coding
- Status badges (DRAFT yellow, PUBLISHED green)
- Action buttons on each row

### Modals
- Rejection reason input
- Confirmation prompts for destructive actions
- Dark overlay (bg-black/50)
- Fixed z-index layering

### Filters & Search
- Tab-like buttons for status filtering
- Real-time search input
- Total count display
- Pagination controls

### Cards
- Statistics display cards with large numbers
- Color-coded by metric type
- Progress bar indicators
- Engagement metrics visualization

---

## Testing Checklist

- [ ] Navigate to /admin without auth → redirect to signin
- [ ] Access /admin with STUDENT role → redirect to dashboard
- [ ] Access /admin with ADMIN role → show admin dashboard
- [ ] View /admin/teacher-requests → show pending applications
- [ ] Click approve on application → update role and remove from table
- [ ] Click reject → modal opens, save reason
- [ ] View /admin/users → show user table with pagination
- [ ] Search users by email → filter results
- [ ] Search users by name → filter results
- [ ] Pagination works → shows correct page
- [ ] Click "Make Admin" → promote user
- [ ] Click "Remove Admin" → demote admin user
- [ ] Cannot remove SUPER_ADMIN → button disabled or unavailable
- [ ] View /admin/courses → show all courses
- [ ] Filter by DRAFT → show only draft courses
- [ ] Filter by PUBLISHED → show only published courses
- [ ] Approve course → status changes to PUBLISHED
- [ ] Reject course → modal opens, save reason
- [ ] Click Progress on published course → show course stats
- [ ] View /admin/profile → show admin information
- [ ] All tables are responsive on mobile

---

## Future Enhancements

- [ ] Export user/course data to CSV
- [ ] Bulk approve/reject actions
- [ ] Email notifications to applicants
- [ ] Activity audit logs
- [ ] Advanced analytics dashboard
- [ ] Instructor revenue dashboard
- [ ] Student progress reports by course
- [ ] Course performance ratings
- [ ] Automated course recommendations
- [ ] Spam/abuse reporting system
