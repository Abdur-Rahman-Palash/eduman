"use server";

const dbUrl = process.env.DATABASE_URL || "";
const isPlaceholderDB = /user:password|xxx|your-|example|localhost/i.test(dbUrl);

async function getPrisma() {
  if (isPlaceholderDB) return null;
  const mod = await import("@/lib/prisma");
  return mod.default || mod;
}

/**
 * Get popular courses sorted by enrollment count
 * @param {number} limit - Number of courses to return
 */
export async function getPopularCourses(limit = 6) {
  try {
    const prisma = await getPrisma();
    if (!prisma) return [];
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        image: true,
        price: true,
        instructor: {
          select: {
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      where: {
        status: "PUBLISHED",
      },
      orderBy: {
        enrollments: {
          _count: "desc",
        },
      },
      take: limit,
    });

    return courses.map((course) => ({
      ...course,
      enrollmentCount: course._count.enrollments,
      thumbnail: course.image,
      _count: undefined,
    }));
  } catch (error) {
    console.error("Error fetching popular courses:", error);
    return [];
  }
}

/**
 * Get instructor feedback/testimonials from courses
 * @param {number} limit - Number of feedback items to return
 */
export async function getInstructorFeedback(limit = 5) {
  try {
    const prisma = await getPrisma();
    if (!prisma) return [];
    const feedback = await prisma.courseFeedback.findMany({
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        course: {
          select: {
            title: true,
            id: true,
          },
        },
      },
      where: {
        rating: {
          gte: 4, // Show only 4+ star reviews
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
    });

    return feedback;
  } catch (error) {
    console.error("Error fetching instructor feedback:", error);
    return [];
  }
}

/**
 * Get platform statistics
 */
export async function getPlatformStats() {
  try {
    const prisma = await getPrisma();
    if (!prisma)
      return {
        totalUsers: 0,
        totalCourses: 0,
        totalEnrollments: 0,
        activeInstructors: 0,
      };

    const [totalUsers, totalCourses, totalEnrollments, activeInstructors] =
      await Promise.all([
        prisma.user.count(),
        prisma.course.count({
          where: { status: "PUBLISHED" },
        }),
        prisma.enrollment.count({
          where: { status: "ACTIVE" },
        }),
        prisma.user.count({
          where: { role: "INSTRUCTOR" },
        }),
      ]);

    return {
      totalUsers,
      totalCourses,
      totalEnrollments,
      activeInstructors,
    };
  } catch (error) {
    console.error("Error fetching platform stats:", error);
    return {
      totalUsers: 0,
      totalCourses: 0,
      totalEnrollments: 0,
      activeInstructors: 0,
    };
  }
}

/**
 * Get featured courses for hero carousel
 */
export async function getFeaturedCourses(limit = 4) {
  try {
    const prisma = await getPrisma();
    if (!prisma) return [];
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        image: true,
        price: true,
        instructor: {
          select: {
            name: true,
          },
        },
      },
      where: {
        status: "PUBLISHED",
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
    });

    return courses;
  } catch (error) {
    console.error("Error fetching featured courses:", error);
    return [];
  }
}
