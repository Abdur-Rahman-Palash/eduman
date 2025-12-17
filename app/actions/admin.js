"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

// Verify admin access
async function verifyAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    throw new Error("Unauthorized - Admin only");
  }

  return user;
}

// ==================== USER MANAGEMENT ====================

export async function getUsers(page = 1, search = "") {
  await verifyAdmin();

  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  const where = search
    ? {
        OR: [
          { email: { contains: search, mode: "insensitive" } },
          { name: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        createdAt: true,
      },
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    total,
    pages: Math.ceil(total / pageSize),
    currentPage: page,
    pageSize,
  };
}

export async function makeUserAdmin(userId) {
  await verifyAdmin();

  if (!userId) {
    throw new Error("User ID is required");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
    throw new Error("User is already an admin");
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role: "ADMIN" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return {
    success: true,
    user: updatedUser,
    message: `${updatedUser.name} has been promoted to Admin`,
  };
}

export async function removeAdminRole(userId) {
  await verifyAdmin();

  if (!userId) {
    throw new Error("User ID is required");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
    throw new Error("User is not an admin");
  }

  if (user.role === "SUPER_ADMIN") {
    throw new Error("Cannot remove SUPER_ADMIN role");
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role: "STUDENT" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return {
    success: true,
    user: updatedUser,
    message: `${updatedUser.name} admin privileges removed`,
  };
}

// ==================== COURSE MANAGEMENT ====================

export async function getAllCourses(status = null, page = 1) {
  await verifyAdmin();

  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  const where = status ? { status } : {};

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      include: {
        instructor: { select: { name: true, email: true } },
        enrollments: true,
        _count: {
          select: {
            enrollments: true,
            modules: true,
          },
        },
      },
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.course.count({ where }),
  ]);

  return {
    courses: courses.map((course) => ({
      ...course,
      enrollmentCount: course._count.enrollments,
      moduleCount: course._count.modules,
    })),
    total,
    pages: Math.ceil(total / pageSize),
    currentPage: page,
    pageSize,
  };
}

export async function approveCourse(courseId) {
  await verifyAdmin();

  if (!courseId) {
    throw new Error("Course ID is required");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { instructor: { select: { name: true, email: true } } },
  });

  if (!course) {
    throw new Error("Course not found");
  }

  const updatedCourse = await prisma.course.update({
    where: { id: courseId },
    data: { status: "PUBLISHED" },
    include: { instructor: { select: { name: true } } },
  });

  return {
    success: true,
    course: updatedCourse,
    message: `Course "${updatedCourse.title}" has been approved and published`,
  };
}

export async function rejectCourse(courseId, rejectionReason = "") {
  await verifyAdmin();

  if (!courseId) {
    throw new Error("Course ID is required");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    throw new Error("Course not found");
  }

  // Store rejection reason in course description or metadata
  const updatedCourse = await prisma.course.update({
    where: { id: courseId },
    data: {
      status: "ARCHIVED",
      description: rejectionReason
        ? `REJECTED: ${rejectionReason}\n\nOriginal: ${course.description || ""}`
        : `REJECTED\n\nOriginal: ${course.description || ""}`,
    },
    include: { instructor: { select: { name: true } } },
  });

  return {
    success: true,
    course: updatedCourse,
    message: `Course "${updatedCourse.title}" has been rejected`,
  };
}

export async function getCourseProgress(courseId) {
  await verifyAdmin();

  if (!courseId) {
    throw new Error("Course ID is required");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        include: {
          lessons: true,
        },
      },
      enrollments: true,
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
  });

  if (!course) {
    throw new Error("Course not found");
  }

  const assignmentCount = await prisma.assignment.count({
    where: {
      lesson: {
        module: { courseId },
      },
    },
  });

  const submissionCount = await prisma.assignmentSubmission.count({
    where: {
      assignment: {
        lesson: {
          module: { courseId },
        },
      },
    },
  });

  return {
    course: {
      id: course.id,
      title: course.title,
      status: course.status,
      instructor: course.instructor,
    },
    stats: {
      totalEnrollments: course._count.enrollments,
      totalModules: course.modules.length,
      totalLessons: course.modules.reduce(
        (sum, m) => sum + m.lessons.length,
        0
      ),
      totalAssignments: assignmentCount,
      totalSubmissions: submissionCount,
    },
  };
}

// ==================== DASHBOARD STATS ====================

export async function getDashboardStats() {
  await verifyAdmin();

  const [totalUsers, totalCourses, pendingApplications, draftCourses] =
    await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.instructorApplication.count({ where: { status: "PENDING" } }),
      prisma.course.count({ where: { status: "DRAFT" } }),
    ]);

  const instructorCount = await prisma.user.count({
    where: { role: "INSTRUCTOR" },
  });

  const studentCount = await prisma.user.count({
    where: { role: "STUDENT" },
  });

  const publishedCourses = await prisma.course.count({
    where: { status: "PUBLISHED" },
  });

  return {
    totalUsers,
    instructorCount,
    studentCount,
    totalCourses,
    publishedCourses,
    draftCourses,
    pendingApplications,
  };
}

// ==================== ACTIVITY LOG ====================

export async function getRecentActivities(limit = 10) {
  await verifyAdmin();

  // Get recent applications
  const recentApplications = await prisma.instructorApplication.findMany({
    take: limit,
    orderBy: { appliedAt: "desc" },
    include: { user: { select: { name: true } } },
  });

  // Get recent courses
  const recentCourses = await prisma.course.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { instructor: { select: { name: true } } },
  });

  // Get recent enrollments
  const recentEnrollments = await prisma.enrollment.findMany({
    take: limit,
    orderBy: { enrolledAt: "desc" },
    include: {
      user: { select: { name: true } },
      course: { select: { title: true } },
    },
  });

  const activities = [
    ...recentApplications.map((app) => ({
      type: "APPLICATION",
      action: `${app.user.name} applied as instructor`,
      timestamp: app.appliedAt,
      status: app.status,
    })),
    ...recentCourses.map((course) => ({
      type: "COURSE",
      action: `${course.instructor.name} created course "${course.title}"`,
      timestamp: course.createdAt,
      status: course.status,
    })),
    ...recentEnrollments.map((enroll) => ({
      type: "ENROLLMENT",
      action: `${enroll.user.name} enrolled in "${enroll.course.title}"`,
      timestamp: enroll.enrolledAt,
      status: enroll.status,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);

  return activities;
}
