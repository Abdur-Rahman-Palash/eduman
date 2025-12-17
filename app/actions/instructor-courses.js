"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

// Get instructor's courses
export async function getInstructorCourses() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Verify user is instructor
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["INSTRUCTOR", "ADMIN", "SUPER_ADMIN"].includes(user?.role)) {
    throw new Error("Not an instructor");
  }

  const courses = await prisma.course.findMany({
    where: { instructorId: session.user.id },
    include: {
      _count: {
        select: {
          enrollments: true,
          modules: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return courses;
}

// Get course details for instructor
export async function getInstructorCourseDetails(courseId) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      instructor: { select: { name: true, email: true, image: true } },
      modules: {
        include: {
          lessons: {
            include: {
              assignments: true,
            },
          },
        },
      },
      enrollments: { select: { id: true, userId: true, progress: true } },
      _count: {
        select: {
          enrollments: true,
          modules: true,
          feedback: true,
        },
      },
    },
  });

  if (!course) {
    throw new Error("Course not found");
  }

  // Verify instructor owns this course
  if (course.instructorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  // Count assignments and submissions
  let totalAssignments = 0;
  let totalSubmissions = 0;

  for (const module of course.modules) {
    for (const lesson of module.lessons) {
      totalAssignments += lesson.assignments.length;
      for (const assignment of lesson.assignments) {
        // Count submissions for this assignment
        const submissionCount = await prisma.assignmentSubmission.count({
          where: { assignmentId: assignment.id },
        });
        totalSubmissions += submissionCount;
      }
    }
  }

  return {
    course,
    stats: {
      totalEnrollments: course._count.enrollments,
      totalAssignments,
      totalSubmissions,
      totalModules: course._count.modules,
      averageRating: course.rating || 0,
      feedbackCount: course._count.feedback,
    },
  };
}

// Create a new course
export async function createCourse(courseData) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Verify user is instructor
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, name: true, email: true },
  });

  if (!["INSTRUCTOR", "ADMIN", "SUPER_ADMIN"].includes(user?.role)) {
    throw new Error("Not an instructor");
  }

  const { title, price, description, image, category } = courseData;

  if (!title?.trim()) {
    throw new Error("Course title is required");
  }

  if (!description?.trim()) {
    throw new Error("Course description is required");
  }

  if (price < 0) {
    throw new Error("Price cannot be negative");
  }

  if (!category?.trim()) {
    throw new Error("Category is required");
  }

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  // Check if slug already exists
  const existingCourse = await prisma.course.findUnique({
    where: { slug },
  });

  if (existingCourse) {
    throw new Error("Course with this title already exists");
  }

  const course = await prisma.course.create({
    data: {
      title,
      slug,
      price: price || 0,
      description,
      image: image || null,
      category,
      instructorId: session.user.id,
      status: "DRAFT",
      isPaid: (price || 0) > 0,
      level: "BEGINNER",
    },
  });

  return {
    success: true,
    course,
    message: "Course created successfully",
  };
}

// Update course
export async function updateCourse(courseId, courseData) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { instructorId: true },
  });

  if (!course) {
    throw new Error("Course not found");
  }

  if (course.instructorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  const { title, price, description, image, category, status } = courseData;

  const updatedCourse = await prisma.course.update({
    where: { id: courseId },
    data: {
      ...(title && { title }),
      ...(price !== undefined && { price }),
      ...(description && { description }),
      ...(image && { image }),
      ...(category && { category }),
      ...(status && { status }),
    },
  });

  return {
    success: true,
    course: updatedCourse,
    message: "Course updated successfully",
  };
}

// Delete course
export async function deleteCourse(courseId) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { instructorId: true, enrollments: true },
  });

  if (!course) {
    throw new Error("Course not found");
  }

  if (course.instructorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  if (course.enrollments.length > 0) {
    throw new Error("Cannot delete course with active enrollments");
  }

  await prisma.course.delete({
    where: { id: courseId },
  });

  return {
    success: true,
    message: "Course deleted successfully",
  };
}

// Create assignment in a lesson
export async function createAssignment(lessonId, assignmentData) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: { include: { course: { select: { instructorId: true } } } },
    },
  });

  if (!lesson) {
    throw new Error("Lesson not found");
  }

  // Verify instructor owns the course
  if (lesson.module.course.instructorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  const { title, description, dueDate } = assignmentData;

  if (!title?.trim()) {
    throw new Error("Assignment title is required");
  }

  const assignment = await prisma.assignment.create({
    data: {
      lessonId,
      title,
      description: description || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      isPublished: true,
      order: 0,
    },
  });

  // Get updated assignment count for the course
  const assignmentCount = await prisma.assignment.count({
    where: {
      lesson: {
        module: { courseId: lesson.module.courseId },
      },
    },
  });

  return {
    success: true,
    assignment,
    assignmentCount,
    message: "Assignment created successfully",
  };
}

// Get assignments for a lesson
export async function getLessonAssignments(lessonId) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      assignments: {
        include: {
          submissions: {
            select: { id: true, status: true },
          },
        },
      },
    },
  });

  if (!lesson) {
    throw new Error("Lesson not found");
  }

  return lesson.assignments;
}

// Get course enrollments with progress
export async function getCourseEnrollments(courseId) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { instructorId: true },
  });

  if (!course || course.instructorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    include: {
      user: { select: { name: true, email: true, image: true } },
    },
    orderBy: { enrolledAt: "desc" },
  });

  return enrollments;
}

// Get course feedback/reviews
export async function getCourseFeedback(courseId) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { instructorId: true },
  });

  if (!course || course.instructorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  const feedback = await prisma.courseFeedback.findMany({
    where: { courseId },
    include: {
      user: { select: { name: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return feedback;
}
